-- Existing registrations can keep their unknown location details.
ALTER TABLE donors
  ADD COLUMN postal_address VARCHAR(255) NULL,
  ADD COLUMN taluka VARCHAR(120) NULL,
  ADD COLUMN pincode CHAR(6) NULL,
  ADD INDEX ix_donors_city (city),
  ADD INDEX ix_donors_taluka (taluka);
