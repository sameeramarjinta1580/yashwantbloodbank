-- Old donors reported age only. Their donation dates must never be used as birthdays.
ALTER TABLE donors ADD COLUMN date_of_birth DATE NULL AFTER age_at_registration;
