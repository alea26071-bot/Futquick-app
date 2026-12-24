-- Isolated transaction: nothing persists. Only confirmed players use a slot.
BEGIN;
DO $$
DECLARE a uuid; b uuid; c uuid; d uuid; game uuid; n integer; denied boolean;
BEGIN
 SELECT id INTO a FROM profiles WHERE suspended_at IS NULL ORDER BY id LIMIT 1;
 SELECT id INTO b FROM profiles WHERE id<>a AND suspended_at IS NULL ORDER BY id LIMIT 1;
 SELECT id INTO c FROM profiles WHERE id NOT IN(a,b) AND suspended_at IS NULL ORDER BY id LIMIT 1;
 SELECT id INTO d FROM profiles WHERE id NOT IN(a,b,c) AND suspended_at IS NULL ORDER BY id LIMIT 1;
 IF d IS NULL THEN RAISE EXCEPTION 'Need four existing profiles for transactional tests'; END IF;
 PERFORM set_config('request.jwt.claim.sub','',true);
 -- Organizer + 2 extra players.
 INSERT INTO peladas(organizer_id,name,location_name,address,latitude,longitude,starts_at,total_slots,field_type,level,auto_approve)
 VALUES(a,'transactional-slots-check','test','test',0,0,now()+interval '2 days',3,'campo','iniciante',false) RETURNING id INTO game;
 SELECT total_slots-filled_slots INTO n FROM peladas WHERE id=game;
 IF n<>2 THEN RAISE EXCEPTION 'Organizer consumed an extra slot: %',n; END IF;
 INSERT INTO pelada_requests(pelada_id,user_id,status) VALUES(game,b,'pending');
 SELECT total_slots-filled_slots INTO n FROM peladas WHERE id=game;
 IF n<>2 THEN RAISE EXCEPTION 'Pending request used a slot'; END IF;
 UPDATE pelada_requests SET status='accepted' WHERE pelada_id=game AND user_id=b;
 UPDATE pelada_requests SET status='accepted' WHERE pelada_id=game AND user_id=b; -- repeat must not double count
 SELECT total_slots-filled_slots INTO n FROM peladas WHERE id=game;
 IF n<>1 THEN RAISE EXCEPTION 'Approval should leave 1, got %',n; END IF;
 INSERT INTO pelada_requests(pelada_id,user_id,status) VALUES(game,c,'accepted');
 SELECT total_slots-filled_slots INTO n FROM peladas WHERE id=game;
 IF n<>0 THEN RAISE EXCEPTION 'Game should be full, got %',n; END IF;
 denied:=false; BEGIN INSERT INTO pelada_requests(pelada_id,user_id,status) VALUES(game,d,'accepted'); EXCEPTION WHEN OTHERS THEN denied:=true; END;
 IF NOT denied THEN RAISE EXCEPTION 'Capacity exceeded on insert'; END IF;
 INSERT INTO pelada_requests(pelada_id,user_id,status) VALUES(game,d,'pending');
 denied:=false; BEGIN UPDATE pelada_requests SET status='accepted' WHERE pelada_id=game AND user_id=d; EXCEPTION WHEN OTHERS THEN denied:=true; END;
 IF NOT denied THEN RAISE EXCEPTION 'Capacity exceeded on approval'; END IF;
 denied:=false; BEGIN UPDATE peladas SET total_slots=2 WHERE id=game; EXCEPTION WHEN OTHERS THEN denied:=true; END;
 IF NOT denied THEN RAISE EXCEPTION 'Capacity reduced below confirmed players'; END IF;
 UPDATE pelada_requests SET status='rejected' WHERE pelada_id=game AND user_id=d;
 SELECT total_slots-filled_slots INTO n FROM peladas WHERE id=game;
 IF n<>0 THEN RAISE EXCEPTION 'Rejecting a pending request changed slots'; END IF;
 UPDATE pelada_requests SET status='cancelled' WHERE pelada_id=game AND user_id=c;
 UPDATE pelada_requests SET status='removed' WHERE pelada_id=game AND user_id=b;
 SELECT total_slots-filled_slots INTO n FROM peladas WHERE id=game;
 IF n<>2 THEN RAISE EXCEPTION 'Leaving/removal did not return slots: %',n; END IF;
 RAISE NOTICE 'slots database test OK';
END $$;
ROLLBACK;
