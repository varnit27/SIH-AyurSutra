from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from models import db, User, Patient, Practitioner,Panchkarma,Appointment,Availability,TherapyCourse
from datetime import datetime, date,timedelta
import calendar


appointments_bp = Blueprint("appointments", __name__, url_prefix="/api")


def get_current_user():
    user_id = get_jwt_identity()
    return User.query.get(user_id)

def require_role(*roles):
    user = get_current_user()
    if not user or user.role not in roles:
        return None, (jsonify({"status": "fail", "message": "Unauthorized access"}), 403)
    return user, None


@appointments_bp.route("/treatments", methods=["GET"])
def get_treatments():
    """Get all available treatments"""
    try:
        therapies = Panchkarma.query.all()
        
        return jsonify({
            "status": "success",
            "data": [
                {
                    "id": therapy.id,
                    "name": therapy.therapy_name,
                    "sessions": therapy.no_of_sessions,
                    "price": therapy.price_per_session,
                    "duration": therapy.session_duration
                } for therapy in therapies
            ]
        })
    except:
        return jsonify({
            "status": "success", 
            "data": [
                {"id": 1, "name": "Vamana", "sessions": 3, "price": 2000, "duration": 90},
                {"id": 2, "name": "Virechana", "sessions": 5, "price": 1500, "duration": 120},
                {"id": 3, "name": "Basti", "sessions": 15, "price": 1000, "duration": 60}
            ]
        })


@appointments_bp.route("/doctors", methods=["GET"])
def get_doctors():
    """Get doctors filtered by gender preference"""
    gender_pref = request.args.get('gender', 'any').lower()
    
    try:
        query = db.session.query(
            Practitioner.id,
            User.username.label('name'),
            User.gender,
            Practitioner.specialization,
            Practitioner.experience_years,
            Practitioner.consultation_fee
        ).join(
            User, Practitioner.user_id == User.id
        ).filter(
            User.is_active == True
        )
        
        # Filter by gender
        if gender_pref != 'any':
            query = query.filter(User.gender.ilike(gender_pref))
        
        doctors = query.all()
        
        return jsonify({
            "status": "success",
            "data": [
                {
                    "id": doc.id,
                    "name": doc.name,
                    "gender": doc.gender,
                    "specialization": doc.specialization,
                    "experience": doc.experience_years,
                    "fee": doc.consultation_fee
                } for doc in doctors
            ]
        })
    except Exception as e:
        return jsonify({
            "status": "fail",
            "message": "Failed to load doctors"
        }), 500

@appointments_bp.route("/availability", methods=["GET"])
def check_availability():
    """Check if doctor is available on a specific date"""
    doctor_id = request.args.get('doctor_id')
    date_str = request.args.get('date')  # "2025-09-25"
    
    if not doctor_id or not date_str:
        return jsonify({
            "status": "fail", 
            "message": "doctor_id and date required"
        }), 400
    
    try:
        # Parse date and get day name
        target_date = datetime.strptime(date_str, '%Y-%m-%d').date()
        day_name = target_date.strftime("%A")  # "Monday"
        
        # Check if doctor works on this day
        availability = Availability.query.filter_by(
            practitioner_id=doctor_id,
            day_of_week=day_name
        ).first()
        
        if not availability:
            return jsonify({
                "status": "success",
                "data": {
                    "available": False,
                    "message": "Doctor not available on this day",
                    "time_slots": []
                }
            })
        
        # Get already booked slots for this date
        booked_appointments = Appointment.query.filter_by(
            practitioner_id=doctor_id,
            appointment_date=target_date
        ).all()
        
        booked_times = [apt.appointment_time.strftime("%H:%M") for apt in booked_appointments]
        
        # Generate available time slots (every 2 hours)
        available_slots = []
        start_hour = availability.start_time.hour
        end_hour = availability.end_time.hour
        
        for hour in range(start_hour, end_hour, 2):  # Every 2 hours
            time_slot = f"{hour:02d}:00"
            if time_slot not in booked_times:
                available_slots.append({
                    "time": time_slot,
                    "display": f"{hour:02d}:00 - {hour+2:02d}:00"
                })
        
        return jsonify({
            "status": "success",
            "data": {
                "available": True,
                "time_slots": available_slots
            }
        })
        
    except Exception as e:
        return jsonify({
            "status": "fail",
            "message": "Failed to check availability"
        }), 500

@appointments_bp.route("/book", methods=["POST"])
@jwt_required()
def book_appointment():
    """Book appointment with automatic session scheduling"""
    
    # Get current patient
    user, err = require_role("patient")
    if err: return err
    
    patient = Patient.query.filter_by(user_id=user.id).first()
    if not patient:
        return jsonify({
            "status": "fail", 
            "message": "Patient profile not found"
        }), 404
    
    data = request.get_json() or {}
    
    # What frontend sends us
    doctor_id = data.get("doctor_id")      # 5
    therapy_id = data.get("therapy_id")    # 3  
    date_str = data.get("date")            # "2025-09-25"
    time_str = data.get("time")            # "14:00"
    booking_type = data.get("booking_type", "single")  # "single" or "course"
    
    if not all([doctor_id, therapy_id, date_str, time_str]):
        return jsonify({
            "status": "fail",
            "message": "Missing: doctor_id, therapy_id, date, time"
        }), 400
    
    try:
        # Convert strings to proper types
        appointment_date = datetime.strptime(date_str, '%Y-%m-%d').date()
        appointment_time = datetime.strptime(time_str, '%H:%M').time()
        
        # Validate doctor and therapy exist
        doctor = Practitioner.query.get(doctor_id)
        therapy = Panchkarma.query.get(therapy_id)
        
        if not doctor or not therapy:
            return jsonify({
                "status": "fail",
                "message": "Invalid doctor or therapy"
            }), 400
        
        print(f"📅 Booking {therapy.therapy_name} - {therapy.no_of_sessions} sessions")
        
        # Check if booking single session or full course
        if booking_type == "single":
            # Book only the first session
            # Check if slot already taken
            existing = Appointment.query.filter_by(
                practitioner_id=doctor_id,
                appointment_date=appointment_date, 
                appointment_time=appointment_time
            ).first()
            
            if existing:
                return jsonify({
                    "status": "fail",
                    "message": "Time slot already booked"
                }), 400
            
            # Create single appointment
            appointment = Appointment(
                patient_id=patient.id,
                practitioner_id=doctor_id,
                therapy_id=therapy_id,
                appointment_date=appointment_date,
                appointment_time=appointment_time,
                status="scheduled",
                session_number=1,
                auto_generated=False
            )
            
            db.session.add(appointment)
            db.session.commit()
            
            return jsonify({
                "status": "success",
                "message": f"Single session of {therapy.therapy_name} booked successfully!",
                "data": {
                    "appointment_id": appointment.id,
                    "doctor": doctor.user.username,
                    "therapy": therapy.therapy_name,
                    "date": date_str,
                    "time": time_str,
                    "sessions_scheduled": 1,
                    "total_sessions": therapy.no_of_sessions
                }
            })
            
        else:
            # Book FULL COURSE - AUTO SCHEDULE ALL SESSIONS
            return auto_schedule_therapy_course(
                patient, doctor_id, therapy_id, therapy, 
                appointment_date, appointment_time
            )
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            "status": "fail", 
            "message": f"Booking failed: {str(e)}"
        }), 500


def auto_schedule_therapy_course(patient, doctor_id, therapy_id, therapy, start_date, start_time):
    """Auto-schedule all sessions for a therapy course"""
    
    try:
        print(f"🔄 Auto-scheduling {therapy.no_of_sessions} sessions of {therapy.therapy_name}")
        
        # Create therapy course record
        course = TherapyCourse(
            patient_id=patient.id,
            therapy_id=therapy_id,
            practitioner_id=doctor_id,
            total_sessions=therapy.no_of_sessions,
            completed_sessions=0,
            course_status="active",
            preferred_time=start_time,
            preferred_day_gap=2  # Every 2 days (can be customized)
        )
        
        db.session.add(course)
        db.session.flush()  # Get course ID
        
        # AUTO-GENERATE ALL SESSIONS
        sessions_created = []
        current_date = start_date
        session_count = 0
        attempts = 0
        max_attempts = therapy.no_of_sessions * 10  # Prevent infinite loop
        
        while session_count < therapy.no_of_sessions and attempts < max_attempts:
            attempts += 1
            
            # Skip weekends
            if current_date.weekday() >= 5:  # Saturday=5, Sunday=6
                current_date += timedelta(days=1)
                continue
            
            # Check for conflicts
            existing_appointment = Appointment.query.filter(
                Appointment.practitioner_id == doctor_id,
                Appointment.appointment_date == current_date,
                Appointment.appointment_time == start_time
            ).first()
            
            if existing_appointment:
                # Try next day
                current_date += timedelta(days=1)
                continue
            
            # Create appointment for this session
            session_count += 1
            appointment = Appointment(
                patient_id=patient.id,
                practitioner_id=doctor_id,
                therapy_id=therapy_id,
                course_id=course.id,
                appointment_date=current_date,
                appointment_time=start_time,
                session_number=session_count,
                status='scheduled',
                auto_generated=True
            )
            
            db.session.add(appointment)
            
            # Calculate end time for display
            start_datetime = datetime.combine(current_date, start_time)
            end_datetime = start_datetime + timedelta(minutes=therapy.session_duration)
            
            sessions_created.append({
                "session_number": session_count,
                "date": current_date.strftime('%Y-%m-%d'),
                "time": start_time.strftime('%H:%M'),
                "time_range": f"{start_time.strftime('%I:%M %p')} - {end_datetime.strftime('%I:%M %p')}",
                "status": "scheduled"
            })
            
            # Next session: every 2 days (customizable)
            current_date += timedelta(days=2)
        
        if session_count < therapy.no_of_sessions:
            db.session.rollback()
            return jsonify({
                "status": "fail",
                "message": f"Could only schedule {session_count}/{therapy.no_of_sessions} sessions. Please choose different dates."
            }), 400
        
        db.session.commit()
        
        return jsonify({
            "status": "success",
            "message": f"Complete {therapy.therapy_name} course scheduled successfully!",
            "data": {
                "course_id": course.id,
                "therapy_name": therapy.therapy_name,
                "total_sessions": therapy.no_of_sessions,
                "sessions_scheduled": session_count,
                "sessions_list": sessions_created,
                "first_session": {
                    "date": sessions_created[0]['date'],
                    "time": sessions_created[0]['time_range']
                },
                "estimated_completion": sessions_created[-1]['date'] if sessions_created else None
            }
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            "status": "fail",
            "message": f"Auto-scheduling failed: {str(e)}"
        }), 500


@appointments_bp.route("/patient/appointments", methods=["GET"])
@jwt_required()
def get_patient_appointments():
    """Get all appointments for current patient with full details"""
    try:
        user, err = require_role("patient")
        if err: return err
        
        patient = Patient.query.filter_by(user_id=user.id).first()
        if not patient:
            return jsonify({
                "status": "success",
                "data": []
            })
        
        # Get all appointments with joined data
        appointments = db.session.query(
            Appointment.id,
            Appointment.appointment_date,
            Appointment.appointment_time,
            Appointment.status,
            Appointment.session_number,
            User.username.label('practitioner_name'),
            Panchkarma.therapy_name.label('treatment_name'),
            Panchkarma.session_duration
        ).join(
            Practitioner, Appointment.practitioner_id == Practitioner.id
        ).join(
            User, Practitioner.user_id == User.id
        ).join(
            Panchkarma, Appointment.therapy_id == Panchkarma.id
        ).filter(
            Appointment.patient_id == patient.id
        ).order_by(
            Appointment.appointment_date.desc(),
            Appointment.appointment_time.desc()
        ).all()
        
        # Format appointments for frontend
        appointment_data = []
        for apt in appointments:
            # Create datetime string for frontend
            apt_datetime = datetime.combine(apt.appointment_date, apt.appointment_time)
            
            # Calculate end time based on session duration
            end_datetime = apt_datetime + timedelta(minutes=apt.session_duration)
            
            appointment_data.append({
                "id": apt.id,
                "date": apt.appointment_date.strftime("%Y-%m-%d"),
                "time": f"{apt.appointment_time.strftime('%I:%M %p')} - {end_datetime.time().strftime('%I:%M %p')}",
                "treatment": apt.treatment_name,
                "doctor": apt.practitioner_name,
                "status": apt.status,
                "session_number": apt.session_number,
                "duration_minutes": apt.session_duration,
                # Add fields your frontend expects
                "scheduled_at": apt_datetime.isoformat(),
                "treatment_type": apt.treatment_name,
                "practitioner_name": apt.practitioner_name,
                "notes": f"Session {apt.session_number} of {apt.treatment_name}"
            })
        
        return jsonify({
            "status": "success",
            "data": appointment_data
        })
        
    except Exception as e:
        print(f"Error loading appointments: {e}")
        return jsonify({
            "status": "success",
            "data": []
        })
    


    


@appointments_bp.route("/book-therapy-course", methods=["POST"])
@jwt_required()
def book_therapy_course():
    """Book complete multi-session therapy course with auto-scheduling"""
    try:
        user, err = require_role("patient")
        if err: return err
        
        patient = Patient.query.filter_by(user_id=user.id).first()
        if not patient:
            return jsonify({"status": "fail", "message": "Patient profile not found"}), 404
        
        data = request.get_json()
        
        # Required fields
        therapy_id = data.get('therapy_id')
        practitioner_id = data.get('practitioner_id')
        first_session_date = data.get('first_session_date')  # YYYY-MM-DD
        preferred_time = data.get('preferred_time')  # HH:MM (24-hour format)
        
        # Optional fields
        frequency = data.get('frequency', 'weekly')  # 'weekly', 'biweekly', 'daily'
        preferred_days = data.get('preferred_days', ['Monday', 'Wednesday', 'Friday'])  # Days of week
        
        # Validation
        if not all([therapy_id, practitioner_id, first_session_date, preferred_time]):
            return jsonify({
                "status": "fail", 
                "message": "therapy_id, practitioner_id, first_session_date, and preferred_time are required"
            }), 400
        
        # Get therapy and practitioner
        therapy = Panchkarma.query.get(therapy_id)
        practitioner = Practitioner.query.get(practitioner_id)
        
        if not therapy:
            return jsonify({"status": "fail", "message": "Therapy not found"}), 404
        if not practitioner:
            return jsonify({"status": "fail", "message": "Practitioner not found"}), 404
        
        # Parse dates and times
        start_date = datetime.strptime(first_session_date, '%Y-%m-%d').date()
        session_time = datetime.strptime(preferred_time, '%H:%M').time()
        
        # Calculate day gap based on frequency
        day_gaps = {
            'daily': 1,
            'alternate': 2, 
            'biweekly': 3,
            'weekly': 7,
            'biweekly': 14
        }
        day_gap = day_gaps.get(frequency, 7)
        
        # Create therapy course record
        course = TherapyCourse(
            patient_id=patient.id,
            therapy_id=therapy_id,
            practitioner_id=practitioner_id,
            total_sessions=therapy.no_of_sessions,
            completed_sessions=0,
            course_status="active",
            preferred_time=session_time,
            preferred_day_gap=day_gap
        )
        
        db.session.add(course)
        db.session.flush()  # Get course ID
        
        # 🎯 AUTO-GENERATE ALL SESSIONS
        sessions_created = []
        current_date = start_date
        session_count = 0
        attempts = 0
        max_attempts = therapy.no_of_sessions * 10  # Prevent infinite loop
        
        while session_count < therapy.no_of_sessions and attempts < max_attempts:
            attempts += 1
            
            # Skip weekends if needed (configurable)
            if current_date.weekday() >= 5:  # Saturday=5, Sunday=6
                current_date += timedelta(days=1)
                continue
            
            # Check if this day is in preferred days (if specified)
            day_name = calendar.day_name[current_date.weekday()]
            if preferred_days and day_name not in preferred_days:
                current_date += timedelta(days=1)
                continue
            
            # Check for conflicts with existing appointments
            existing_appointment = Appointment.query.filter(
                Appointment.practitioner_id == practitioner_id,
                Appointment.appointment_date == current_date,
                Appointment.appointment_time == session_time,
                Appointment.status.in_(['scheduled', 'ongoing'])
            ).first()
            
            if existing_appointment:
                # Try next day
                current_date += timedelta(days=1)
                continue
            
            # Create appointment for this session
            session_count += 1
            appointment = Appointment(
                patient_id=patient.id,
                practitioner_id=practitioner_id,
                therapy_id=therapy_id,
                course_id=course.id,
                appointment_date=current_date,
                appointment_time=session_time,
                session_number=session_count,
                status='scheduled',
                auto_generated=True
            )
            
            db.session.add(appointment)
            
            # Calculate end time for display
            start_datetime = datetime.combine(current_date, session_time)
            end_datetime = start_datetime + timedelta(minutes=therapy.session_duration)
            
            sessions_created.append({
                "session_number": session_count,
                "date": current_date.strftime('%Y-%m-%d'),
                "day_of_week": day_name,
                "time": session_time.strftime('%H:%M'),
                "time_range": f"{session_time.strftime('%I:%M %p')} - {end_datetime.strftime('%I:%M %p')}",
                "status": "scheduled"
            })
            
            # Calculate next session date based on frequency
            if frequency == 'weekly':
                current_date += timedelta(days=7)
            elif frequency == 'biweekly':
                current_date += timedelta(days=3)  # Every 3 days
            elif frequency == 'alternate':
                current_date += timedelta(days=2)  # Every other day
            elif frequency == 'daily':
                current_date += timedelta(days=1)  # Daily
            else:
                current_date += timedelta(days=day_gap)
        
        if session_count < therapy.no_of_sessions:
            db.session.rollback()
            return jsonify({
                "status": "fail",
                "message": f"Could only schedule {session_count}/{therapy.no_of_sessions} sessions. Please choose different dates or practitioner."
            }), 400
        
        # Update course with first and last session dates
        course.created_at = datetime.utcnow()
        course.last_session_date = None  # Will be updated when sessions are completed
        
        db.session.commit()
        
        # Calculate course duration
        first_session = sessions_created[0]
        last_session = sessions_created[-1]
        start_date_obj = datetime.strptime(first_session['date'], '%Y-%m-%d').date()
        end_date_obj = datetime.strptime(last_session['date'], '%Y-%m-%d').date()
        duration_days = (end_date_obj - start_date_obj).days
        duration_weeks = duration_days // 7
        
        return jsonify({
            "status": "success",
            "message": f"Complete {therapy.therapy_name} course booked successfully!",
            "data": {
                "course_id": course.id,
                "therapy_name": therapy.therapy_name,
                "practitioner_name": practitioner.user.username,
                "patient_name": user.username,
                "total_sessions": therapy.no_of_sessions,
                "frequency": frequency,
                "course_duration": {
                    "total_days": duration_days,
                    "total_weeks": duration_weeks,
                    "start_date": first_session['date'],
                    "end_date": last_session['date']
                },
                "sessions_schedule": sessions_created,
                "next_session": {
                    "date": first_session['date'],
                    "time": first_session['time_range'],
                    "session_number": 1
                },
                "estimated_cost": therapy.price_per_session * therapy.no_of_sessions,
                "per_session_duration": f"{therapy.session_duration} minutes"
            }
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            "status": "fail",
            "message": f"Failed to book therapy course: {str(e)}"
        }), 500
    

@appointments_bp.route("/therapy-course/<int:course_id>/sessions", methods=["GET"])
@jwt_required()
def get_therapy_course_sessions(course_id):
    """Get all sessions for a therapy course with progress tracking"""
    try:
        current_user_data = get_jwt_identity()
        user = User.query.get(current_user_data['user_id']) if isinstance(current_user_data, dict) else User.query.get(current_user_data)
        
        if not user:
            return jsonify({"status": "fail", "message": "User not found"}), 404
        
        # Get course and verify access
        course = TherapyCourse.query.get_or_404(course_id)
        
        # Check if user has access to this course
        has_access = False
        if user.role == "patient":
            patient = Patient.query.filter_by(user_id=user.id).first()
            has_access = (patient and course.patient_id == patient.id)
        elif user.role == "practitioner":
            practitioner = Practitioner.query.filter_by(user_id=user.id).first()
            has_access = (practitioner and course.practitioner_id == practitioner.id)
        elif user.role == "admin":
            has_access = True
        
        if not has_access:
            return jsonify({"status": "fail", "message": "Access denied"}), 403
        
        # Get all sessions for this course
        sessions = Appointment.query.filter_by(course_id=course_id).order_by(
            Appointment.session_number.asc()
        ).all()
        
        # Format sessions with enhanced status
        today = datetime.now().date()
        now = datetime.now().time()
        sessions_data = []
        
        for session in sessions:
            session_date = session.appointment_date
            session_time = session.appointment_time
            
            # Enhanced status logic
            if session.status == 'completed':
                display_status = 'completed'
                status_color = 'green'
                status_icon = '✅'
            elif session.status == 'cancelled':
                display_status = 'cancelled'
                status_color = 'red'
                status_icon = '❌'
            elif session_date < today:
                display_status = 'missed'
                status_color = 'orange'
                status_icon = '⚠️'
            elif session_date == today:
                if session_time <= now:
                    display_status = 'ongoing'
                    status_color = 'blue'
                    status_icon = '🔄'
                else:
                    display_status = 'today'
                    status_color = 'purple'
                    status_icon = '📅'
            else:
                display_status = 'upcoming'
                status_color = 'gray'
                status_icon = '⏳'
            
            sessions_data.append({
                "id": session.id,
                "session_number": session.session_number,
                "date": session_date.strftime('%Y-%m-%d'),
                "time": session.appointment_time.strftime('%H:%M'),
                "time_range": session.get_time_range(),
                "day_of_week": session_date.strftime('%A'),
                "formatted_date": session_date.strftime('%B %d, %Y'),
                "status": session.status,
                "display_status": display_status,
                "status_color": status_color,
                "status_icon": status_icon,
                "is_past": session_date < today,
                "is_today": session_date == today,
                "is_future": session_date > today,
                "can_cancel": session_date > today and session.status == 'scheduled',
                "can_reschedule": session_date > today and session.status == 'scheduled'
            })
        
        # Course summary with enhanced analytics
        progress_percentage = round((course.completed_sessions / course.total_sessions) * 100)
        remaining_sessions = course.total_sessions - course.completed_sessions
        
        # Find next session
        next_session = None
        for session in sessions_data:
            if session['display_status'] in ['upcoming', 'today']:
                next_session = session
                break
        
        course_data = {
            "id": course.id,
            "therapy_name": course.therapy.therapy_name,
            "practitioner_name": course.practitioner.user.username,
            "patient_name": course.patient.user.username,
            "total_sessions": course.total_sessions,
            "completed_sessions": course.completed_sessions,
            "remaining_sessions": remaining_sessions,
            "progress_percentage": progress_percentage,
            "course_status": course.course_status,
            "preferred_time": course.preferred_time.strftime('%H:%M'),
            "frequency": f"Every {course.preferred_day_gap} days",
            "created_at": course.created_at.strftime('%Y-%m-%d'),
            "next_session": next_session,
            "estimated_completion": sessions_data[-1]['date'] if sessions_data else None,
            "therapy_details": {
                "session_duration": course.therapy.session_duration,
                "cost_per_session": course.therapy.price_per_session,
                "total_cost": course.therapy.price_per_session * course.total_sessions
            }
        }
        
        return jsonify({
            "status": "success",
            "data": {
                "course": course_data,
                "sessions": sessions_data,
                "analytics": {
                    "total_sessions": len(sessions_data),
                    "completed": len([s for s in sessions_data if s['display_status'] == 'completed']),
                    "upcoming": len([s for s in sessions_data if s['display_status'] == 'upcoming']),
                    "missed": len([s for s in sessions_data if s['display_status'] == 'missed']),
                    "cancelled": len([s for s in sessions_data if s['display_status'] == 'cancelled']),
                    "progress_percentage": progress_percentage
                }
            }
        })
        
    except Exception as e:
        return jsonify({
            "status": "fail",
            "message": f"Failed to get therapy sessions: {str(e)}"
        }), 500

