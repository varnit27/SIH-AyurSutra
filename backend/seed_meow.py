from app import create_app  # Import your app factory
from models import db, User, Patient, Practitioner, Panchkarma, Availability
from datetime import datetime, date, time

def seed_database():
    """Seed database with 10 patients and 10 practitioners + sample therapies"""
    
    print("🌱 Seeding database with sample data...")
    
    # Sample therapies first
    therapies_data = [
        {"name": "Vamana", "sessions": 7, "duration": 120, "price": 2500},
        {"name": "Virechana", "sessions": 5, "duration": 90, "price": 2000},
        {"name": "Basti", "sessions": 14, "duration": 60, "price": 1500},
        {"name": "Nasya", "sessions": 7, "duration": 45, "price": 1200},
        {"name": "Raktamokshana", "sessions": 3, "duration": 75, "price": 3000},
    
    ]
    
    # Create therapies
    for therapy_data in therapies_data:
        therapy = Panchkarma(
            therapy_name=therapy_data["name"],
            no_of_sessions=therapy_data["sessions"],
            session_duration=therapy_data["duration"],
            price_per_session=therapy_data["price"]
        )
        db.session.add(therapy)
    
    # 10 Patients
    patients_data = [
        {"name": "Arjun Sharma", "email": "arjun.sharma@email.com", "phone": "9876543210", "gender": "male", "dob": "1992-03-15", "blood": "O+"},
        {"name": "Priya Patel", "email": "priya.patel@email.com", "phone": "9876543211", "gender": "female", "dob": "1988-07-22", "blood": "A+"},
        {"name": "Rahul Kumar", "email": "rahul.kumar@email.com", "phone": "9876543212", "gender": "male", "dob": "1995-11-08", "blood": "B+"},
        {"name": "Sneha Gupta", "email": "sneha.gupta@email.com", "phone": "9876543213", "gender": "female", "dob": "1990-01-18", "blood": "AB+"},
        {"name": "Vikram Singh", "email": "vikram.singh@email.com", "phone": "9876543214", "gender": "male", "dob": "1987-09-12", "blood": "O-"},
        {"name": "Kavita Joshi", "email": "kavita.joshi@email.com", "phone": "9876543215", "gender": "female", "dob": "1993-05-27", "blood": "A-"},
        {"name": "Amit Verma", "email": "amit.verma@email.com", "phone": "9876543216", "gender": "male", "dob": "1991-12-03", "blood": "B-"},
        {"name": "Ritu Agarwal", "email": "ritu.agarwal@email.com", "phone": "9876543217", "gender": "female", "dob": "1989-04-16", "blood": "AB-"},
        {"name": "Suresh Mehta", "email": "suresh.mehta@email.com", "phone": "9876543218", "gender": "male", "dob": "1985-08-25", "blood": "O+"},
        {"name": "Anjali Rao", "email": "anjali.rao@email.com", "phone": "9876543219", "gender": "female", "dob": "1994-02-14", "blood": "A+"},
    ]
    
    print("👨‍💼 Creating 10 patients...")
    for i, patient_data in enumerate(patients_data, 1):
        # Create user
        user = User(
            username=patient_data["name"],
            email=patient_data["email"],
            phoneno=patient_data["phone"],
            gender=patient_data["gender"],
            dob=datetime.strptime(patient_data["dob"], "%Y-%m-%d").date(),
            role="patient",
            is_active=True
        )
        user.set_password("patient123")
        db.session.add(user)
        db.session.flush()  # Get user ID
        
        # Create patient profile
        patient = Patient(
            user_id=user.id,
            blood_group=patient_data["blood"],
            emergency_contact_phone=f"98765432{20+i}",
            medical_history=f"Patient {i} - No major medical issues reported"
        )
        db.session.add(patient)
        print(f"✅ Created patient: {patient_data['name']}")
    
    # 10 Practitioners (WITH CONSULTATION FEES)
    practitioners_data = [
        {"name": "Dr. Rajesh Kumar", "email": "dr.rajesh@clinic.com", "phone": "9876501234", "gender": "male", "specialization": "Panchakarma Specialist", "exp": 15, "license": "AYU001", "qual": "BAMS, MD (Ayurveda)", "fee": 1500.0},
        {"name": "Dr. Sunita Sharma", "email": "dr.sunita@clinic.com", "phone": "9876501235", "gender": "female", "specialization": "Women's Health Ayurveda", "exp": 12, "license": "AYU002", "qual": "BAMS, MS (Ayurveda)", "fee": 1200.0},
        {"name": "Dr. Manoj Agarwal", "email": "dr.manoj@clinic.com", "phone": "9876501236", "gender": "male", "specialization": "Orthopedic Ayurveda", "exp": 18, "license": "AYU003", "qual": "BAMS, MD (Kayachikitsa)", "fee": 1800.0},
        {"name": "Dr. Pooja Jain", "email": "dr.pooja@clinic.com", "phone": "9876501237", "gender": "female", "specialization": "Skin & Beauty Care", "exp": 10, "license": "AYU004", "qual": "BAMS, Diploma in Cosmetology", "fee": 1000.0},
        {"name": "Dr. Sunil Gupta", "email": "dr.sunil@clinic.com", "phone": "9876501238", "gender": "male", "specialization": "Respiratory Disorders", "exp": 20, "license": "AYU005", "qual": "BAMS, MD (Swasthavritta)", "fee": 2000.0},
        {"name": "Dr. Meera Reddy", "email": "dr.meera@clinic.com", "phone": "9876501239", "gender": "female", "specialization": "Digestive Health", "exp": 14, "license": "AYU006", "qual": "BAMS, PG Diploma", "fee": 1300.0},
        {"name": "Dr. Ashok Yadav", "email": "dr.ashok@clinic.com", "phone": "9876501240", "gender": "male", "specialization": "Joint & Muscle Care", "exp": 16, "license": "AYU007", "qual": "BAMS, MD (Shalakya)", "fee": 1600.0},
        {"name": "Dr. Kavitha Nair", "email": "dr.kavitha@clinic.com", "phone": "9876501241", "gender": "female", "specialization": "Mental Health Ayurveda", "exp": 11, "license": "AYU008", "qual": "BAMS, Yoga Certification", "fee": 1400.0},
        {"name": "Dr. Deepak Malhotra", "email": "dr.deepak@clinic.com", "phone": "9876501242", "gender": "male", "specialization": "Cardiac Ayurveda", "exp": 22, "license": "AYU009", "qual": "BAMS, MD (Kayachikitsa)", "fee": 2200.0},
        {"name": "Dr. Shruti Patel", "email": "dr.shruti@clinic.com", "phone": "9876501243", "gender": "female", "specialization": "Pediatric Ayurveda", "exp": 13, "license": "AYU010", "qual": "BAMS, DCH", "fee": 1100.0},
    ]
    
    print("👩‍⚕️ Creating 10 practitioners...")
    for i, doc_data in enumerate(practitioners_data, 1):
        # Create user
        user = User(
            username=doc_data["name"],
            email=doc_data["email"],
            phoneno=doc_data["phone"],
            gender=doc_data["gender"],
            dob=date(1970 + i, 3, 15),
            role="practitioner",
            is_active=True
        )
        user.set_password("doctor123")
        db.session.add(user)
        db.session.flush()
        
        # Create practitioner profile (WITH consultation_fee)
        practitioner = Practitioner(
            user_id=user.id,
            specialization=doc_data["specialization"],
            experience_years=doc_data["exp"],
            license_no=doc_data["license"],
            qualification=doc_data["qual"],
            clinic_address=f"Ayurveda Clinic {i}, Medical Complex, City Center",
            consultation_fee=doc_data["fee"],  # CONSULTATION FEES INCLUDED
            availability_status=True
        )
        db.session.add(practitioner)
        db.session.flush()
        
        # Create availability schedule (Monday to Saturday)
        days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
        for day in days:
            availability = Availability(
                practitioner_id=practitioner.id,
                day_of_week=day,
                start_time=time(9, 0),  # 9:00 AM
                end_time=time(17, 0)    # 5:00 PM
            )
            db.session.add(availability)
        
        print(f"✅ Created practitioner: {doc_data['name']} (Fee: ₹{doc_data['fee']})")
    
    # Commit all changes
    db.session.commit()
    print("🎉 Database seeded successfully!")
    print("\n📊 Summary:")
    print(f"✅ Created {len(therapies_data)} therapies")
    print(f"✅ Created {len(patients_data)} patients") 
    print(f"✅ Created {len(practitioners_data)} practitioners with consultation fees")
    print(f"✅ Created availability schedules for all practitioners")
    print("\n🔑 Login Credentials:")
    print("👨‍💼 Patients: Use any patient email with password 'patient123'")
    print("👩‍⚕️ Doctors: Use any doctor email with password 'doctor123'")
    print("\n💰 Consultation Fee Range: ₹1,000 - ₹2,200")

if __name__ == "__main__":
    # Create Flask app and run with app context
    app = create_app()
    
    with app.app_context():
        # Create all tables first
        db.create_all()
        
        # Then seed data
        seed_database()
