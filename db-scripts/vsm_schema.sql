-- 1) Create database (change name if you prefer)
DROP DATABASE IF EXISTS vsm_db;
CREATE DATABASE vsm_db
  CHARACTER SET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;
 
USE vsm_db;
 
-- 2) Apps table
DROP TABLE IF EXISTS apps;
CREATE TABLE apps (
  id VARCHAR(50) NOT NULL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
 
-- 3) States table
DROP TABLE IF EXISTS states;
CREATE TABLE states (
  id VARCHAR(50) NOT NULL PRIMARY KEY,
  app_id VARCHAR(50) NOT NULL,
  name VARCHAR(255),
  type VARCHAR(50),                -- e.g. CURRENT / FUTURE (optional)
  state_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_states_app FOREIGN KEY (app_id) REFERENCES apps(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
 
CREATE INDEX idx_states_app ON states(app_id);
CREATE INDEX idx_states_order ON states(state_order);
 
-- 4) Stages table (final columns: observation, reject_percent, occurrences)
DROP TABLE IF EXISTS stages;
CREATE TABLE stages (
  id VARCHAR(50) NOT NULL PRIMARY KEY,
  app_id VARCHAR(50) NOT NULL,
  state_id VARCHAR(50),
  name VARCHAR(150) NOT NULL,
  order_index INT NOT NULL DEFAULT 0,
  wait_time INT NOT NULL DEFAULT 0,
  stage_time INT NOT NULL DEFAULT 0,
  people TEXT,
  process TEXT,
  technology TEXT,
  observation TEXT,
  reject_percent INT NOT NULL DEFAULT 0,
  occurrences INT NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_stages_app FOREIGN KEY (app_id) REFERENCES apps(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_stages_state FOREIGN KEY (state_id) REFERENCES states(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
 
CREATE INDEX idx_stages_app ON stages(app_id);
CREATE INDEX idx_stages_state ON stages(state_id);
CREATE INDEX idx_stages_order ON stages(app_id, state_id, order_index);
 
-- 5) (Optional) If your project used any other tables (users, tokens, etc.) add them here.
-- NOTE: The above are the primary tables used by the VSM app as discussed.
 
-- 6) Example seed data (optional) — small sample so UI has something to show:
INSERT INTO apps (id, name, description) VALUES
  ('app-1-uuid', 'Sample App', 'Demo app created for local testing');
 
INSERT INTO states (id, app_id, name, type, state_order) VALUES
  ('state-1-uuid', 'app-1-uuid', 'Initial State', 'FUTURE', 0),
  ('state-2-uuid', 'app-1-uuid', 'Stabilization', 'FUTURE', 1);
 
INSERT INTO stages (id, app_id, state_id, name, order_index, wait_time, stage_time, people, process, technology, observation, reject_percent, occurrences)
VALUES
  ('stage-1-uuid', 'app-1-uuid', 'state-1-uuid', 'Idea', 0, 5, 60, 'PM', 'Capture idea and scope', 'Docs', '', 2, 1),
  ('stage-2-uuid', 'app-1-uuid', 'state-1-uuid', 'Design', 1, 10, 120, 'Designer', 'Wireframes & mockups', 'Figma', '', 3, 1),
  ('stage-3-uuid', 'app-1-uuid', 'state-2-uuid', 'Release', 0, 0, 30, 'DevOps', 'Deploy & monitor', 'CI/CD', '', 1, 1);
 
-- 7) Confirm counts (nice check)
SELECT COUNT(*) AS apps_count FROM apps;
SELECT COUNT(*) AS states_count FROM states;
SELECT COUNT(*) AS stages_count FROM stages;