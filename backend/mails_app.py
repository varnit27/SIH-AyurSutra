
# Add these new routes to your app.py

@app.route("/check-existing-patients")
def check_existing_patients():
    """Show all existing patients in your database"""
    try:
        # Get all existing patients
        patients = db.session.query(Patient, User).join(
            User, Patient.user_id == User.id
        ).all()
        
        patients_info = []
        for patient, user in patients:
            patients_info.append({
                "patient_id": patient.id,
                "user_id": user.id,
                "name": user.username,
                "email": user.email,
                "phone": user.phoneno,
                "role": user.role,
                "joined_date": user.created_at.strftime('%Y-%m-%d %H:%M') if user.created_at else 'Unknown'
            })
        
        return {
            "status": "success",
            "message": f"Found {len(patients_info)} existing patients",
            "patients": patients_info,
            "note": "These are your real patients from the database"
        }
        
    except Exception as e:
        return {"status": "error", "message": str(e)}, 500

@app.route("/check-existing-appointments")
def check_existing_appointments():
    """Show all existing appointments in your database"""
    try:
        from datetime import date
        
        # Get all appointments
        appointments = db.session.query(
            Appointment, Patient, User, Panchkarma, Practitioner
        ).join(
            Patient, Appointment.patient_id == Patient.id
        ).join(
            User, Patient.user_id == User.id
        ).join(
            Panchkarma, Appointment.therapy_id == Panchkarma.id
        ).join(
            Practitioner, Appointment.practitioner_id == Practitioner.id
        ).all()
        
        appointments_info = []
        today = date.today()
        
        for appointment, patient, user, therapy, practitioner in appointments:
            prac_user = practitioner.user if practitioner else None
            
            appointments_info.append({
                "appointment_id": appointment.id,
                "patient_name": user.username,
                "patient_email": user.email,
                "therapy": therapy.therapy_name,
                "practitioner": prac_user.username if prac_user else "Unknown",
                "date": appointment.appointment_date.strftime('%Y-%m-%d'),
                "time": appointment.appointment_time.strftime('%H:%M'),
                "status": appointment.status,
                "is_today": appointment.appointment_date == today,
                "is_upcoming": appointment.appointment_date >= today
            })
        
        # Group appointments
        today_appointments = [apt for apt in appointments_info if apt["is_today"]]
        upcoming_appointments = [apt for apt in appointments_info if apt["is_upcoming"] and not apt["is_today"]]
        past_appointments = [apt for apt in appointments_info if not apt["is_upcoming"]]
        
        return {
            "status": "success",
            "total_appointments": len(appointments_info),
            "today_appointments": today_appointments,
            "upcoming_appointments": upcoming_appointments,
            "past_appointments": past_appointments[:10],  # Show last 10
            "summary": {
                "total": len(appointments_info),
                "today": len(today_appointments),
                "upcoming": len(upcoming_appointments),
                "past": len(past_appointments)
            }
        }
        
    except Exception as e:
        return {"status": "error", "message": str(e)}, 500

@app.route("/send-emails-to-existing-patients")
def send_emails_to_existing_patients():
    """Send emails to your EXISTING patients who have appointments today"""
    try:
        from datetime import date
        
        print("📧 Sending emails to EXISTING patients with today's appointments...")
        
        # Get today's appointments from your existing database
        today_appointments = Appointment.query.filter(
            Appointment.appointment_date == date.today(),
            Appointment.status.in_(['scheduled', 'confirmed'])
        ).all()
        
        if not today_appointments:
            return {
                "status": "info",
                "message": "No appointments scheduled for today in your database",
                "suggestion": "Create appointments for existing patients with /create-todays-appointments-for-existing-patients"
            }
        
        emails_sent = []
        emails_failed = []
        
        for appointment in today_appointments:
            try:
                patient = appointment.patient
                user = patient.user if patient else None
                
                if not user or not user.email:
                    emails_failed.append({
                        "appointment_id": appointment.id,
                        "reason": "No patient email address"
                    })
                    continue
                
                # Get appointment details
                therapy = appointment.therapy
                practitioner = appointment.practitioner
                prac_user = practitioner.user if practitioner else None
                
                session_data = {
                    'therapy_name': therapy.therapy_name if therapy else 'Ayurveda Treatment',
                    'appointment_date': appointment.appointment_date.strftime('%A, %B %d, %Y'),
                    'appointment_time': appointment.appointment_time.strftime('%I:%M %p'),
                    'practitioner_name': prac_user.username if prac_user else 'Your Practitioner'
                }
                
                # Send email to EXISTING patient
                success = email_service.send_session_notification(
                    patient_email=user.email,
                    patient_name=user.username,
                    session_data=session_data
                )
                
                if success:
                    emails_sent.append({
                        "appointment_id": appointment.id,
                        "patient_name": user.username,
                        "patient_email": user.email,
                        "appointment_time": session_data['appointment_time'],
                        "therapy": session_data['therapy_name']
                    })
                    print(f"✅ Email sent to EXISTING patient: {user.email} ({user.username})")
                else:
                    emails_failed.append({
                        "appointment_id": appointment.id,
                        "patient_name": user.username,
                        "patient_email": user.email,
                        "reason": "Email sending failed"
                    })
                    print(f"❌ Failed to send email to: {user.email}")
                    
            except Exception as e:
                emails_failed.append({
                    "appointment_id": appointment.id,
                    "reason": f"Error: {str(e)}"
                })
        
        return {
            "status": "success",
            "message": f"Email process completed for existing patients!",
            "emails_sent": len(emails_sent),
            "emails_failed": len(emails_failed),
            "total_appointments": len(today_appointments),
            "sent_details": emails_sent,
            "failed_details": emails_failed,
            "note": "These were sent to your EXISTING patients from the database"
        }
        
    except Exception as e:
        return {"status": "error", "message": str(e)}, 500

@app.route("/create-todays-appointments-for-existing-patients")
def create_todays_appointments_for_existing_patients():
    """Create today's appointments for your EXISTING patients"""
    try:
        from datetime import date, time
        
        # Get existing patients (not test patients)
        existing_patients = db.session.query(Patient, User).join(
            User, Patient.user_id == User.id
        ).filter(
            User.role == 'patient'
        ).all()
        
        if not existing_patients:
            return {
                "status": "error",
                "message": "No existing patients found in database",
                "suggestion": "Make sure you have patients registered through your app"
            }
        
        # Get therapy and practitioner
        therapy = Panchkarma.query.first()
        practitioner = Practitioner.query.first()
        
        if not therapy:
            return {"status": "error", "message": "No therapy found. Create a therapy first."}, 400
        if not practitioner:
            return {"status": "error", "message": "No practitioner found. Create a practitioner first."}, 400
        
        appointments_created = []
        appointment_times = [
            time(9, 0),    # 9:00 AM
            time(11, 30),  # 11:30 AM
            time(14, 0),   # 2:00 PM
            time(16, 30),  # 4:30 PM
            time(18, 0),   # 6:00 PM
        ]
        
        # Create appointments for existing patients
        for i, (patient, user) in enumerate(existing_patients[:5]):  # Max 5 appointments
            # Check if patient already has appointment today
            existing_appointment = Appointment.query.filter(
                Appointment.patient_id == patient.id,
                Appointment.appointment_date == date.today()
            ).first()
            
            if not existing_appointment:
                new_appointment = Appointment(
                    patient_id=patient.id,
                    practitioner_id=practitioner.id,
                    therapy_id=therapy.id,
                    appointment_date=date.today(),
                    appointment_time=appointment_times[i % len(appointment_times)],
                    status="scheduled"
                )
                
                db.session.add(new_appointment)
                
                appointments_created.append({
                    "patient_name": user.username,
                    "patient_email": user.email,
                    "time": appointment_times[i % len(appointment_times)].strftime('%I:%M %p'),
                    "therapy": therapy.therapy_name
                })
        
        db.session.commit()
        
        return {
            "status": "success",
            "message": f"Created {len(appointments_created)} appointments for existing patients!",
            "appointments": appointments_created,
            "date": str(date.today()),
            "next_step": "Now send emails with /send-emails-to-existing-patients"
        }
        
    except Exception as e:
        db.session.rollback()
        return {"status": "error", "message": str(e)}, 500

@app.route("/manual-send-daily-reminders")
def manual_send_daily_reminders():
    """Manually trigger the daily reminder system for existing patients"""
    try:
        print("🌅 MANUAL TRIGGER: Daily reminders for existing patients...")
        
        # Use the actual scheduler function
        sent_count = advanced_notifier.send_daily_reminders()
        
        return {
            "status": "success",
            "message": f"Daily reminder system executed!",
            "emails_sent": sent_count,
            "note": "This uses your EXISTING patients and appointments from the database",
            "system": "Production email scheduler"
        }
        
    except Exception as e:
        return {"status": "error", "message": str(e)}, 500