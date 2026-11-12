ALTER TABLE public.whatsapp_logs ADD COLUMN IF NOT EXISTS provider_message_id text, ADD COLUMN IF NOT EXISTS parameters jsonb NOT NULL DEFAULT '[]'::jsonb, ADD COLUMN IF NOT EXISTS send_error jsonb, ADD COLUMN IF NOT EXISTS sent_at timestamptz, ADD COLUMN IF NOT EXISTS delivered_at timestamptz, ADD COLUMN IF NOT EXISTS read_at timestamptz, ADD COLUMN IF NOT EXISTS failed_at timestamptz;
CREATE UNIQUE INDEX IF NOT EXISTS whatsapp_logs_provider_message_id_idx ON public.whatsapp_logs(provider_message_id) WHERE provider_message_id IS NOT NULL;
CREATE TABLE public.whatsapp_webhook_events (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), delivery_id text NOT NULL UNIQUE, event text NOT NULL, payload jsonb NOT NULL, received_at timestamptz NOT NULL DEFAULT now(), processed_at timestamptz, processing_error text, next_retry_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.whatsapp_webhook_events TO authenticated;
GRANT ALL ON public.whatsapp_webhook_events TO service_role;
ALTER TABLE public.whatsapp_webhook_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read WhatsApp inbox" ON public.whatsapp_webhook_events FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'platform_owner'));
CREATE INDEX whatsapp_webhook_pending_idx ON public.whatsapp_webhook_events(next_retry_at) WHERE processed_at IS NULL;
CREATE OR REPLACE FUNCTION public.process_whatsapp_events(_message_id text DEFAULT NULL) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE e record; s jsonb; v jsonb; t timestamptz; pending boolean; affected integer; done integer:=0; state text;
BEGIN
 FOR e IN SELECT * FROM public.whatsapp_webhook_events WHERE processed_at IS NULL AND (next_retry_at<=now() OR _message_id IS NOT NULL) ORDER BY next_retry_at,received_at LIMIT 20 FOR UPDATE SKIP LOCKED LOOP
  BEGIN
   pending:=false; v:=e.payload#>'{entry,0,changes,0,value}';
   IF e.event='whatsapp.status' THEN
    FOR s IN SELECT value FROM jsonb_array_elements(COALESCE(v->'statuses','[]'::jsonb)) LOOP
     state:=s->>'status'; t:=to_timestamp((s->>'timestamp')::double precision);
     IF t IS NULL THEN RAISE EXCEPTION 'Missing provider timestamp'; END IF;
     UPDATE public.whatsapp_logs SET
      sent_at=CASE WHEN state='sent' THEN COALESCE(sent_at,t) ELSE sent_at END,
      delivered_at=CASE WHEN state='delivered' THEN COALESCE(delivered_at,t) ELSE delivered_at END,
      read_at=CASE WHEN state='read' THEN COALESCE(read_at,t) ELSE read_at END,
      failed_at=CASE WHEN state='failed' THEN COALESCE(failed_at,t) ELSE failed_at END,
      send_error=CASE WHEN s ? 'errors' THEN s->'errors' ELSE send_error END,
      status=CASE WHEN state='read' THEN 'read' WHEN status='read' THEN status WHEN state='delivered' THEN 'delivered' WHEN status='delivered' THEN status WHEN state='failed' THEN 'failed' WHEN status='failed' THEN status WHEN state='sent' THEN 'sent' ELSE status END
     WHERE provider_message_id=s->>'id';
     GET DIAGNOSTICS affected=ROW_COUNT;
     IF affected=0 THEN pending:=true; END IF;
    END LOOP;
   ELSIF e.event='whatsapp.account_update' THEN
    IF v->>'event' IN ('PARTNER_REMOVED','PARTNER_APP_UNINSTALLED','ACCOUNT_OFFBOARDED') OR (v->>'event'='DISABLED_UPDATE' AND v#>>'{ban_info,waba_ban_state}'='DISABLE') THEN
     INSERT INTO public.store_settings(key,value,is_public) VALUES('whatsapp_sending_paused','true',false) ON CONFLICT(key) DO UPDATE SET value='true';
    ELSIF v->>'event'='ACCOUNT_RECONNECTED' THEN
     INSERT INTO public.store_settings(key,value,is_public) VALUES('whatsapp_sending_paused','false',false) ON CONFLICT(key) DO UPDATE SET value='false';
    END IF;
   END IF;
   UPDATE public.whatsapp_webhook_events SET processed_at=CASE WHEN pending THEN NULL ELSE now() END, processing_error=CASE WHEN pending THEN 'Awaiting outbound message record' ELSE NULL END, next_retry_at=now()+interval '1 minute' WHERE id=e.id;
   done:=done+1;
  EXCEPTION WHEN OTHERS THEN
   UPDATE public.whatsapp_webhook_events SET processing_error=SQLERRM,next_retry_at=now()+interval '1 minute' WHERE id=e.id;
  END;
 END LOOP;
 RETURN done;
END $$;
REVOKE ALL ON FUNCTION public.process_whatsapp_events(text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.process_whatsapp_events(text) TO service_role;
CREATE OR REPLACE FUNCTION public.claim_whatsapp_send(_id uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 UPDATE public.whatsapp_logs SET status='sending',send_error=NULL WHERE id=_id AND status IN ('pending','blocked_template','configuration_error');
 RETURN FOUND;
END $$;
REVOKE ALL ON FUNCTION public.claim_whatsapp_send(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_whatsapp_send(uuid) TO service_role;