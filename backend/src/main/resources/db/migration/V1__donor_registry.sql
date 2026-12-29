CREATE TABLE admin_users (
 id BIGINT PRIMARY KEY AUTO_INCREMENT,
 username VARCHAR(100) NOT NULL UNIQUE,
 password_hash VARCHAR(255) CHARACTER SET ascii NOT NULL,
 enabled BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
 CHECK (CHAR_LENGTH(TRIM(username)) > 0),
 CHECK (enabled IN (0,1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_as_ci;

CREATE TABLE pdf_templates (
 id BIGINT PRIMARY KEY AUTO_INCREMENT,
 config JSON NOT NULL,
 created_by BIGINT,
 created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
 FOREIGN KEY (created_by) REFERENCES admin_users(id),
 CHECK (JSON_TYPE(config) = 'OBJECT')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Empty overrides select the approved, bundled Sankalp Patra.
INSERT INTO pdf_templates (config) VALUES (JSON_OBJECT());

CREATE TABLE donors (
 id BIGINT PRIMARY KEY AUTO_INCREMENT,
 full_name VARCHAR(150) NOT NULL,
 mobile VARCHAR(10) CHARACTER SET ascii NOT NULL,
 email VARCHAR(254),
 age_at_registration TINYINT UNSIGNED NOT NULL,
 gender VARCHAR(20),
 blood_group VARCHAR(7) NOT NULL,
 city VARCHAR(120) NOT NULL,
 district VARCHAR(120) NOT NULL,
 state VARCHAR(120) NOT NULL,
 donated_before BOOLEAN NOT NULL,
 last_donation DATE,
 emergency_available BOOLEAN NOT NULL,
 contact_consent BOOLEAN NOT NULL,
 consent_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
 consent_revoked_at TIMESTAMP(6) NULL,
 template_id BIGINT NOT NULL,
 registered_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
 updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
 UNIQUE KEY uq_donors_mobile (mobile),
 FOREIGN KEY (template_id) REFERENCES pdf_templates(id),
 CHECK (mobile REGEXP '^[6-9][0-9]{9}$'),
 CHECK (age_at_registration BETWEEN 1 AND 120),
 CHECK (gender IN ('FEMALE','MALE','OTHER','UNDISCLOSED')),
 CHECK (blood_group IN ('A+','A-','B+','B-','AB+','AB-','O+','O-','UNKNOWN')),
 CHECK (CHAR_LENGTH(TRIM(full_name)) > 0 AND CHAR_LENGTH(TRIM(city)) > 0
    AND CHAR_LENGTH(TRIM(district)) > 0 AND CHAR_LENGTH(TRIM(state)) > 0),
 CHECK (donated_before IN (0,1) AND (donated_before OR last_donation IS NULL)),
 CHECK (emergency_available IN (0,1)),
 CHECK (contact_consent IN (0,1) AND
    ((contact_consent = 1 AND consent_revoked_at IS NULL) OR
     (contact_consent = 0 AND consent_revoked_at IS NOT NULL AND consent_revoked_at >= consent_at))),
 INDEX ix_name (full_name),
 INDEX ix_recent (registered_at,id),
 INDEX ix_group_date (blood_group,registered_at),
 INDEX ix_district_date (district,registered_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_as_ci;
