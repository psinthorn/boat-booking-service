-- Contact Submissions Table Migration
-- This table stores all contact form submissions from the website

CREATE TABLE IF NOT EXISTS contact_submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    tour_interest VARCHAR(100),
    preferred_date DATE,
    group_size VARCHAR(20),
    message TEXT NOT NULL,
    contact_preference VARCHAR(10) DEFAULT 'email' CHECK (contact_preference IN ('email', 'phone')),
    status VARCHAR(20) DEFAULT 'new' CHECK (status IN ('new', 'responded', 'closed')),
    admin_notes TEXT,
    responded_by INTEGER REFERENCES users(id),
    responded_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_contact_submissions_email ON contact_submissions(email);
CREATE INDEX IF NOT EXISTS idx_contact_submissions_status ON contact_submissions(status);
CREATE INDEX IF NOT EXISTS idx_contact_submissions_created_at ON contact_submissions(created_at);
CREATE INDEX IF NOT EXISTS idx_contact_submissions_tour_interest ON contact_submissions(tour_interest);

-- Create trigger to update updated_at timestamp
CREATE TRIGGER IF NOT EXISTS update_contact_submissions_timestamp 
    AFTER UPDATE ON contact_submissions
BEGIN
    UPDATE contact_submissions 
    SET updated_at = CURRENT_TIMESTAMP 
    WHERE id = NEW.id;
END;