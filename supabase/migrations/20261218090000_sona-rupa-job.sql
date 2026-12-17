insert into jobs (id, name, runner, schedule) values
  ('sona_rupa', 'সোনা-রূপার রেট (বাজুস)', 'GitHub Actions', 'দিনে দুইবার')
on conflict (id) do update set name = excluded.name, runner = excluded.runner, schedule = excluded.schedule;
