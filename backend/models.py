from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, date, timedelta, time


db = SQLAlchemy()

class Panchkarma(db.Model):
    __tablename__ = "panchkarma"

    id = db.Column(db.Integer, primary_key=True)
    therapy_name = db.Column(db.String(100), nullable=False, unique=True)
    no_of_sessions = db.Column(db.Integer, nullable=False)
    price_per_session = db.Column(db.Integer, nullable=False)
    session_duration = db.Column(db.Integer, nullable=False)



class User(db.Model):
    __tablename__ = "users"
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(100), nullable=False, unique=True)
    email = db.Column(db.String(120), nullable=False, unique=True)
    password_hash = db.Column(db.String(200), nullable=False)
    role = db.Column(db.String(32), nullable=False)  # 'patient' | 'practitioner'

    phoneno = db.Column(db.String(15), nullable=True)
    dob = db.Column(db.Date, nullable=True)
    gender = db.Column(db.String(10), nullable=True)
   
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)



    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
    
    patient = db.relationship("Patient", back_populates="user", uselist=False, cascade="all, delete-orphan")
    practitioner = db.relationship("Practitioner", back_populates="user", uselist=False, cascade="all, delete-orphan")




class Patient(db.Model):
    __tablename__ = "patients"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True)
    
    medical_history = db.Column(db.String(500))
    blood_group = db.Column(db.String(3))
    emergency_contact_phone = db.Column(db.String(20))

    user = db.relationship("User", back_populates="patient")

    

class Practitioner(db.Model):
    __tablename__ = "practitioners"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True)

    specialization = db.Column(db.String(120))
    experience_years = db.Column(db.Integer)
    license_no = db.Column(db.String(64))
    qualification = db.Column(db.String(100))
    clinic_address = db.Column(db.String(150))
    consultation_fee = db.Column(db.Float)

    availability_status = db.Column(db.Boolean, default=True)
    user = db.relationship("User", back_populates="practitioner")

class Appointment(db.Model):
    __tablename__ = "appointments"
    
    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey("patients.id"), nullable=False)
    practitioner_id = db.Column(db.Integer, db.ForeignKey("practitioners.id"), nullable=False)
    therapy_id = db.Column(db.Integer, db.ForeignKey("panchkarma.id"), nullable=False)
    
    # BASIC APPOINTMENT FIELDS
    appointment_date = db.Column(db.Date, nullable=False)
    appointment_time = db.Column(db.Time, nullable=False)  # ⚠️ YOU WERE MISSING THIS!
    session_number = db.Column(db.Integer, default=1)
    
    # SESSION TRACKING FIELDS
    session_start_time = db.Column(db.DateTime, nullable=True)  # When session actually started
    session_end_time = db.Column(db.DateTime, nullable=True)    # When session ended  
    actual_duration = db.Column(db.Integer, nullable=True)      # Actual duration in minutes
    session_notes = db.Column(db.Text, nullable=True)           # ⚠️ YOU WERE MISSING THIS!
    
    # COURSE & STATUS FIELDS
    course_id = db.Column(db.Integer, db.ForeignKey("therapy_courses.id"), nullable=True)  # ⚠️ ADDED PROPER FK
    status = db.Column(db.String(20), default="scheduled")      # scheduled, confirmed, ongoing, completed, cancelled
    auto_generated = db.Column(db.Boolean, default=False)
    
    # TIMESTAMP
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # RELATIONSHIPS
    patient = db.relationship("Patient", backref="appointments")
    practitioner = db.relationship("Practitioner", backref="appointments") 
    therapy = db.relationship("Panchkarma", backref="appointments")
    course = db.relationship("TherapyCourse", backref="appointments")  # ⚠️ ADDED RELATIONSHIP
    
    # HELPER METHOD TO CALCULATE END TIME - FIXED
    def get_end_time(self):
        """Calculate end time based on therapy duration"""
        if self.therapy and self.therapy.session_duration and self.appointment_time:
            # Create datetime from appointment_time
            start_datetime = datetime.combine(datetime.today(), self.appointment_time)
            end_datetime = start_datetime + timedelta(minutes=self.therapy.session_duration)
            return end_datetime.time()
        elif self.appointment_time:
            # Fallback: add 60 minutes if no therapy duration
            start_datetime = datetime.combine(datetime.today(), self.appointment_time)
            end_datetime = start_datetime + timedelta(minutes=60)
            return end_datetime.time()
        return None
    
    # HELPER METHOD TO GET TIME RANGE STRING - FIXED
    def get_time_range(self):
        """Get formatted time range string"""
        if not self.appointment_time:
            return "Time TBD"
        
        try:
            start_12h = self.appointment_time.strftime('%I:%M %p')
            end_time = self.get_end_time()
            
            if end_time:
                end_12h = end_time.strftime('%I:%M %p')
                return f"{start_12h} - {end_12h}"
            else:
                return f"{start_12h} (Duration TBD)"
        except Exception as e:
            return f"Time: {self.appointment_time}"
    
    # NEW: HELPER METHOD FOR STATUS COLOR
    def get_status_color(self):
        """Get status color for frontend"""
        colors = {
            'scheduled': '#434329',
            'confirmed': '#228B22', 
            'ongoing': '#FF8C00',
            'completed': '#8B4513',
            'cancelled': '#DC143C'
        }
        return colors.get(self.status, '#434329')
    
    # NEW: HELPER METHOD TO CHECK IF SESSION CAN START
    def can_start_session(self):
        """Check if session can be started"""
        return self.status in ['scheduled', 'confirmed'] and self.appointment_date <= date.today()
    
    # NEW: HELPER METHOD TO CHECK IF SESSION CAN BE COMPLETED
    def can_complete_session(self):
        """Check if session can be completed"""
        return self.status == 'ongoing'
    
    # NEW: HELPER METHOD TO GET SESSION DURATION
    def get_session_duration(self):
        """Get actual or expected session duration"""
        if self.actual_duration:
            return self.actual_duration
        elif self.therapy and self.therapy.session_duration:
            return self.therapy.session_duration
        return 60  # Default 60 minutes
    
    def __repr__(self):
        return f'<Appointment {self.id}: {self.patient.user.username if self.patient else "Unknown"} - {self.therapy.therapy_name if self.therapy else "Unknown"} on {self.appointment_date}>'




class Availability(db.Model):
    __tablename__ = "availability"
    
    # Primary Key
    id = db.Column(db.Integer, primary_key=True)
    
    # WHICH doctor
    practitioner_id = db.Column(db.Integer, db.ForeignKey("practitioners.id"), nullable=False)
    
    # WHEN they work  
    day_of_week = db.Column(db.String(10), nullable=False)    # "Monday", "Tuesday"
    start_time = db.Column(db.Time, nullable=False)           # 09:00:00
    end_time = db.Column(db.Time, nullable=False)             # 17:00:00
    
    # Relationship
    practitioner = db.relationship("Practitioner", backref="availability")



class SessionFeedback(db.Model):
    __tablename__ = "session_feedback"
    
    id = db.Column(db.Integer, primary_key=True)
    appointment_id = db.Column(db.Integer, db.ForeignKey("appointments.id"), nullable=False)
    patient_id = db.Column(db.Integer, db.ForeignKey("patients.id"), nullable=False)
    
    # Wellness metrics (1-10 scale)
    pain_level = db.Column(db.Integer, nullable=False)        # Lower is better
    energy_level = db.Column(db.Integer, nullable=False)      # Higher is better
    sleep_quality = db.Column(db.Integer, nullable=False)     # Higher is better
    mood = db.Column(db.Integer, nullable=False)              # Higher is better
    appetite = db.Column(db.Integer, nullable=False)          # Higher is better
    overall_satisfaction = db.Column(db.Integer, nullable=False) # Higher is better
    

    
    # Relationships
    appointment = db.relationship("Appointment", backref="feedback")
    patient = db.relationship("Patient", backref="session_feedbacks")


# Add this new model for tracking complete therapy courses
class TherapyCourse(db.Model):
    __tablename__ = "therapy_courses"
    
    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey("patients.id"), nullable=False)
    therapy_id = db.Column(db.Integer, db.ForeignKey("panchkarma.id"), nullable=False)
    practitioner_id = db.Column(db.Integer, db.ForeignKey("practitioners.id"), nullable=False)
    
    # Course tracking
    total_sessions = db.Column(db.Integer, nullable=False)
    completed_sessions = db.Column(db.Integer, default=0)
    course_status = db.Column(db.String(20), default="active")  # active, completed, cancelled
    
    # Scheduling info
    preferred_time = db.Column(db.Time, nullable=False)
    preferred_day_gap = db.Column(db.Integer, default=7)  # Days between sessions (weekly = 7)
    
    # Relationships
    patient = db.relationship("Patient", backref="therapy_courses")
    therapy = db.relationship("Panchkarma", backref="courses")
    practitioner = db.relationship("Practitioner", backref="assigned_courses")
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    last_session_date = db.Column(db.Date)

# Update your existing Appointment model - add these fields:
