from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from models import db, User, Patient, Practitioner,Panchkarma,Appointment,Availability,SessionFeedback,TherapyCourse
from datetime import datetime, date,timedelta


patients_bp = Blueprint("patients", __name__, url_prefix="/api/patient")


def get_current_user():
    user_id = get_jwt_identity()
    return User.query.get(user_id)

def require_role(*roles):
    user = get_current_user()
    if not user or user.role not in roles:
        return None, (jsonify({"status": "fail", "message": "Unauthorized access"}), 403)
    return user, None

@patients_bp.route("/user/profile", methods=["PUT"])
@jwt_required()
def update_user_profile():
    """Update current user's profile data"""
    
    user, err = require_role("patient", "practitioner", "admin")
    if err: return err
    
    data = request.get_json() or {}
    
    # Update user table fields
    if 'username' in data:
        user.username = data['username']
    if 'phoneno' in data:
        user.phoneno = data['phoneno']
    if 'dob' in data and data['dob']:
        user.dob = datetime.strptime(data['dob'], '%Y-%m-%d').date()
    if 'gender' in data:
        user.gender = data['gender']
    
    # Update role-specific data
    if user.role == "patient":
        patient = Patient.query.filter_by(user_id=user.id).first()
        if patient:
            if 'therapist_gender_pref' in data:
                patient.therapist_gender_pref = data['therapist_gender_pref']
            if 'medical_history' in data:
                patient.medical_history = data['medical_history']
            if 'blood_group' in data:
                patient.blood_group = data['blood_group']
            if 'emergency_contact_phone' in data:
                patient.emergency_contact_phone = data['emergency_contact_phone']
    
    try:
        db.session.commit()
        return jsonify({
            "status": "success",
            "message": "Profile updated successfully"
        })
    except Exception as e:
        db.session.rollback()
        return jsonify({
            "status": "fail",
            "message": "Failed to update profile"
        }), 500


@patients_bp.route("/treatments", methods=["GET"])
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


@patients_bp.route("/doctors", methods=["GET"])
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

@patients_bp.route("/availability", methods=["GET"])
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

@patients_bp.route("/book", methods=["POST"])
@jwt_required()
def book_appointment():
    """Book appointment with minimal data"""
    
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
        
        # Create appointment
        appointment = Appointment(
            patient_id=patient.id,
            practitioner_id=doctor_id,
            therapy_id=therapy_id,
            appointment_date=appointment_date,
            appointment_time=appointment_time,
            status="scheduled",
            session_number=1
        )
        
        db.session.add(appointment)
        db.session.commit()
        
        return jsonify({
            "status": "success",
            "message": "Appointment booked successfully!",
            "data": {
                "appointment_id": appointment.id,
                "doctor": doctor.user.username,
                "therapy": therapy.therapy_name,
                "date": date_str,
                "time": time_str
            }
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            "status": "fail", 
            "message": f"Booking failed: {str(e)}"
        }), 500

# @patients_bp.route("/patient/appointments", methods=["GET"])
# @jwt_required()
# def get_patient_appointments():
#     """Get all appointments for current patient with full details"""
#     try:
#         user, err = require_role("patient")
#         if err: return err
        
#         patient = Patient.query.filter_by(user_id=user.id).first()
#         if not patient:
#             return jsonify({
#                 "status": "success",
#                 "data": []
#             })
        
#         # Get all appointments with joined data
#         appointments = db.session.query(
#             Appointment.id,
#             Appointment.appointment_date,
#             Appointment.appointment_time,
#             Appointment.status,
#             Appointment.session_number,
#             User.username.label('practitioner_name'),
#             Panchkarma.therapy_name.label('treatment_name'),
#             Panchkarma.session_duration
#         ).join(
#             Practitioner, Appointment.practitioner_id == Practitioner.id
#         ).join(
#             User, Practitioner.user_id == User.id
#         ).join(
#             Panchkarma, Appointment.therapy_id == Panchkarma.id
#         ).filter(
#             Appointment.patient_id == patient.id
#         ).order_by(
#             Appointment.appointment_date.desc(),
#             Appointment.appointment_time.desc()
#         ).all()
        
#         # Format appointments for frontend
#         appointment_data = []
#         for apt in appointments:
#             # Create datetime string for frontend
#             apt_datetime = datetime.combine(apt.appointment_date, apt.appointment_time)
            
#             # Calculate end time based on session duration
#             end_datetime = apt_datetime + timedelta(minutes=apt.session_duration)
            
#             appointment_data.append({
#                 "id": apt.id,
#                 "date": apt.appointment_date.strftime("%Y-%m-%d"),
#                 "time": f"{apt.appointment_time.strftime('%I:%M %p')} - {end_datetime.time().strftime('%I:%M %p')}",
#                 "treatment": apt.treatment_name,
#                 "doctor": apt.practitioner_name,
#                 "status": apt.status,
#                 "session_number": apt.session_number,
#                 "duration_minutes": apt.session_duration,
#                 # Add fields your frontend expects
#                 "scheduled_at": apt_datetime.isoformat(),
#                 "treatment_type": apt.treatment_name,
#                 "practitioner_name": apt.practitioner_name,
#                 "notes": f"Session {apt.session_number} of {apt.treatment_name}"
#             })
        
#         return jsonify({
#             "status": "success",
#             "data": appointment_data
#         })
        
#     except Exception as e:
#         print(f"Error loading appointments: {e}")
#         return jsonify({
#             "status": "success",
#             "data": []
#         })


@patients_bp.route("/patient/progress", methods=["GET"])
@jwt_required()
def get_patient_progress():
    """Get patient progress data from feedback"""
    try:
        user, err = require_role("patient")
        if err: return err
        
        patient = Patient.query.filter_by(user_id=user.id).first()
        if not patient:
            return jsonify({
                "status": "success", 
                "data": {"no_patient": True}
            })
        
        # Get feedback data to calculate progress
        feedback_data = db.session.query(
            SessionFeedback.pain_level,
            SessionFeedback.energy_level,
            SessionFeedback.sleep_quality,
            SessionFeedback.mood,
            SessionFeedback.appetite,
            SessionFeedback.overall_satisfaction,
            Appointment.appointment_date
        ).join(
            Appointment, SessionFeedback.appointment_id == Appointment.id
        ).filter(
            SessionFeedback.patient_id == patient.id
        ).order_by(
            Appointment.appointment_date.asc()
        ).all()
        
        # Get total appointments count
        total_appointments = Appointment.query.filter_by(patient_id=patient.id).count()
        
        if not feedback_data:
            # No feedback yet - return basic stats with dummy progression
            return jsonify({
                "status": "success",
                "data": {
                    "stats": {
                        "sessions_completed": total_appointments,
                        "total_sessions": max(total_appointments, 8),  # At least 8 total
                        "completion_percentage": round((total_appointments / max(total_appointments, 8)) * 100),
                        "current_week": max(1, total_appointments // 2),
                        "total_weeks": 8,
                        "wellness_score": 65,  # Default starting score
                        "improvement": 20
                    },
                    "wellness_progression": [
                        {"week": 1, "score": 45},
                        {"week": 2, "score": 55},
                        {"week": 3, "score": 65}
                    ],
                    "symptom_improvement": [
                        {"symptom": "Pain Level", "thisWeek": 7, "lastWeek": 5},
                        {"symptom": "Energy", "thisWeek": 6, "lastWeek": 4},
                        {"symptom": "Sleep Quality", "thisWeek": 7, "lastWeek": 5},
                        {"symptom": "Mood", "thisWeek": 8, "lastWeek": 6},
                        {"symptom": "Appetite", "thisWeek": 7, "lastWeek": 5}
                    ],
                    "milestones": [
                        {
                            "date": "2025-09-20",
                            "title": f"Completed {total_appointments} Sessions",
                            "description": "Great progress on your wellness journey!",
                            "achieved": True
                        }
                    ]
                }
            })
        
        # Calculate wellness progression from real feedback
        wellness_progression = []
        symptom_totals = {
            "pain": [], "energy": [], "sleep": [], "mood": [], "appetite": []
        }
        
        for i, feedback in enumerate(feedback_data, 1):
            # Calculate wellness score (invert pain, average others)
            wellness_score = (
                (11 - feedback.pain_level) +  # Invert pain
                feedback.energy_level + 
                feedback.sleep_quality + 
                feedback.mood + 
                feedback.appetite + 
                feedback.overall_satisfaction
            ) / 6 * 10  # Convert to percentage
            
            wellness_progression.append({
                "week": i,
                "score": round(wellness_score)
            })
            
            # Store for symptom improvement calculation
            symptom_totals["pain"].append(11 - feedback.pain_level)  # Invert pain
            symptom_totals["energy"].append(feedback.energy_level)
            symptom_totals["sleep"].append(feedback.sleep_quality)
            symptom_totals["mood"].append(feedback.mood)
            symptom_totals["appetite"].append(feedback.appetite)
        
        # Calculate symptom improvement (first vs recent average)
        first_feedback = feedback_data[0]
        recent_avg_count = min(3, len(feedback_data))  # Last 3 sessions or all if less
        recent_feedback = feedback_data[-recent_avg_count:]
        
        symptom_improvement = [
            {
                "symptom": "Pain Level",
                "lastWeek": 11 - first_feedback.pain_level,  # Invert for display
                "thisWeek": round(sum(11 - f.pain_level for f in recent_feedback) / len(recent_feedback))
            },
            {
                "symptom": "Energy",
                "lastWeek": first_feedback.energy_level,
                "thisWeek": round(sum(f.energy_level for f in recent_feedback) / len(recent_feedback))
            },
            {
                "symptom": "Sleep Quality",
                "lastWeek": first_feedback.sleep_quality,
                "thisWeek": round(sum(f.sleep_quality for f in recent_feedback) / len(recent_feedback))
            },
            {
                "symptom": "Mood",
                "lastWeek": first_feedback.mood,
                "thisWeek": round(sum(f.mood for f in recent_feedback) / len(recent_feedback))
            },
            {
                "symptom": "Appetite",
                "lastWeek": first_feedback.appetite,
                "thisWeek": round(sum(f.appetite for f in recent_feedback) / len(recent_feedback))
            }
        ]
        
        current_wellness = wellness_progression[-1]["score"]
        first_wellness = wellness_progression[0]["score"]
        improvement = current_wellness - first_wellness
        
        return jsonify({
            "status": "success",
            "data": {
                "stats": {
                    "sessions_completed": len(feedback_data),
                    "total_sessions": max(len(feedback_data), 8),
                    "completion_percentage": round((len(feedback_data) / max(len(feedback_data), 8)) * 100),
                    "current_week": len(feedback_data),
                    "total_weeks": 8,
                    "wellness_score": current_wellness,
                    "improvement": round(improvement)
                },
                "wellness_progression": wellness_progression,
                "symptom_improvement": symptom_improvement,
                "milestones": [
                    {
                        "date": feedback_data[-1].appointment_date.strftime("%Y-%m-%d"),
                        "title": f"Completed {len(feedback_data)} Sessions with Feedback",
                        "description": f"Wellness improved by {improvement}% through consistent feedback",
                        "achieved": True
                    },
                    {
                        "date": (datetime.now() + timedelta(weeks=2)).strftime("%Y-%m-%d"),
                        "title": "Next Milestone",
                        "description": "Continue providing feedback to track progress",
                        "achieved": False
                    }
                ]
            }
        })
        
    except Exception as e:
        print(f"Progress error: {e}")
        return jsonify({
            "status": "success",  # Don't fail completely
            "data": {
                "stats": {
                    "sessions_completed": 0,
                    "total_sessions": 8,
                    "completion_percentage": 0,
                    "current_week": 1,
                    "total_weeks": 8,
                    "wellness_score": 50,
                    "improvement": 0
                },
                "wellness_progression": [{"week": 1, "score": 50}],
                "symptom_improvement": [],
                "milestones": []
            }
        })

    

@patients_bp.route("/patient/feedback", methods=["POST"])
@jwt_required()
def submit_patient_feedback():
    """Submit patient feedback for a session"""
    try:
        user, err = require_role("patient")
        if err: return err
        
        patient = Patient.query.filter_by(user_id=user.id).first()
        if not patient:
            return jsonify({
                "status": "fail",
                "message": "Patient profile not found"
            }), 404
        
        data = request.get_json() or {}
        
        appointment_id = data.get("appointment_id")
        pain_level = data.get("pain_level")
        energy_level = data.get("energy_level")
        sleep_quality = data.get("sleep_quality")
        mood = data.get("mood")
        appetite = data.get("appetite")
        overall_satisfaction = data.get("overall_satisfaction")
        
        # Validate required fields
        if not appointment_id or not all([
            pain_level is not None,
            energy_level is not None,
            sleep_quality is not None,
            mood is not None,
            appetite is not None,
            overall_satisfaction is not None
        ]):
            return jsonify({
                "status": "fail",
                "message": "All feedback fields are required"
            }), 400
        
        # Verify appointment belongs to this patient
        appointment = Appointment.query.filter_by(
            id=appointment_id,
            patient_id=patient.id
        ).first()
        
        if not appointment:
            return jsonify({
                "status": "fail",
                "message": "Appointment not found"
            }), 404
        
        # Check if feedback already exists
        existing_feedback = SessionFeedback.query.filter_by(
            appointment_id=appointment_id
        ).first()
        
        if existing_feedback:
            return jsonify({
                "status": "fail",
                "message": "Feedback already submitted for this session"
            }), 400
        
        # Create new feedback
        feedback = SessionFeedback(
            appointment_id=appointment_id,
            patient_id=patient.id,
            pain_level=pain_level,
            energy_level=energy_level,
            sleep_quality=sleep_quality,
            mood=mood,
            appetite=appetite,
            overall_satisfaction=overall_satisfaction
        )
        
        db.session.add(feedback)
        db.session.commit()
        
        return jsonify({
            "status": "success",
            "message": "Feedback submitted successfully",
            "data": {
                "feedback_id": feedback.id
            }
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            "status": "fail",
            "message": f"Failed to submit feedback: {str(e)}"
        }), 500
    

@patients_bp.route("/therapy-courses", methods=["GET"])
@jwt_required()
def get_patient_therapy_courses():
    """Get all therapy courses for current patient"""
    try:
        user, err = require_role("patient")
        if err: return err
        
        patient = Patient.query.filter_by(user_id=user.id).first()
        if not patient:
            return jsonify({"status": "success", "data": []})
        
        # Get all therapy courses for this patient
        courses = TherapyCourse.query.filter_by(patient_id=patient.id).all()
        
        result = []
        for course in courses:
            # Get next session
            next_session = None
            next_appointment = Appointment.query.filter(
                Appointment.course_id == course.id,
                Appointment.status == 'scheduled',
                Appointment.appointment_date >= date.today()
            ).order_by(Appointment.appointment_date.asc(), Appointment.appointment_time.asc()).first()
            
            if next_appointment:
                next_session = {
                    "date": next_appointment.appointment_date.isoformat(),
                    "time": next_appointment.get_time_range(),
                    "session_number": next_appointment.session_number
                }
            
            # Calculate estimated completion
            last_appointment = Appointment.query.filter_by(course_id=course.id).order_by(
                Appointment.appointment_date.desc()
            ).first()
            
            estimated_completion = None
            if last_appointment:
                estimated_completion = last_appointment.appointment_date.isoformat()
            
            result.append({
                "id": course.id,
                "therapy_name": course.therapy.therapy_name,
                "practitioner_name": course.practitioner.user.username,
                "total_sessions": course.total_sessions,
                "completed_sessions": course.completed_sessions,
                "course_status": course.course_status,
                "created_at": course.created_at.isoformat() if course.created_at else None,
                "estimated_completion": estimated_completion,
                "next_session": next_session,
                "frequency": f"Every {course.preferred_day_gap} days",
                "therapy_details": {
                    "session_duration": course.therapy.session_duration,
                    "cost_per_session": course.therapy.price_per_session,
                    "total_cost": course.therapy.price_per_session * course.total_sessions
                }
            })
        
        return jsonify({
            "status": "success",
            "data": result
        })
        
    except Exception as e:
        return jsonify({
            "status": "fail",
            "message": f"Failed to get therapy courses: {str(e)}",
            "data": []
        })

@patients_bp.route("/appointments", methods=["GET"])
@jwt_required()
def get_patient_appointments():
    """Get all appointments for current patient"""
    try:
        user, err = require_role("patient")
        if err: return err
        
        patient = Patient.query.filter_by(user_id=user.id).first()
        if not patient:
            return jsonify({"status": "success", "data": []})
        
        appointments = Appointment.query.filter_by(patient_id=patient.id).order_by(
            Appointment.appointment_date.desc()
        ).all()
        
        result = []
        for apt in appointments:
            # Check if feedback exists
            has_feedback = SessionFeedback.query.filter_by(appointment_id=apt.id).first() is not None
            
            result.append({
                "id": apt.id,
                "date": apt.appointment_date.isoformat(),
                "time": apt.get_time_range(),
                "treatment": apt.therapy.therapy_name,
                "doctor": apt.practitioner.user.username,
                "status": apt.status,
                "session_number": apt.session_number,
                "course_id": apt.course_id,
                "auto_generated": apt.auto_generated,
                "has_feedback": has_feedback,
                "notes": f"Session {apt.session_number} of {apt.therapy.therapy_name}" if apt.session_number else f"{apt.therapy.therapy_name} session"
            })
        
        return jsonify({
            "status": "success", 
            "data": result
        })
        
    except Exception as e:
        return jsonify({
            "status": "fail",
            "message": f"Failed to get appointments: {str(e)}",
            "data": []
        })

@patients_bp.route("/feedback", methods=["POST"])
@jwt_required()
def submit_session_feedback():
    """Submit feedback for a completed session"""
    try:
        user, err = require_role("patient")
        if err: return err
        
        patient = Patient.query.filter_by(user_id=user.id).first()
        if not patient:
            return jsonify({"status": "fail", "message": "Patient profile not found"}), 404
        
        data = request.get_json()
        appointment_id = data.get('appointment_id')
        
        if not appointment_id:
            return jsonify({"status": "fail", "message": "appointment_id required"}), 400
        
        # Verify appointment belongs to this patient
        appointment = Appointment.query.filter_by(
            id=appointment_id, 
            patient_id=patient.id
        ).first()
        
        if not appointment:
            return jsonify({"status": "fail", "message": "Appointment not found"}), 404
        
        # Check if feedback already exists
        existing_feedback = SessionFeedback.query.filter_by(
            appointment_id=appointment_id
        ).first()
        
        if existing_feedback:
            return jsonify({"status": "fail", "message": "Feedback already submitted"}), 400
        
        # Create feedback
        feedback = SessionFeedback(
            appointment_id=appointment_id,
            patient_id=patient.id,
            pain_level=data.get('pain_level', 5),
            energy_level=data.get('energy_level', 5),
            sleep_quality=data.get('sleep_quality', 5),
            mood=data.get('mood', 5),
            appetite=data.get('appetite', 5),
            overall_satisfaction=data.get('overall_satisfaction', 5)
        )
        
        db.session.add(feedback)
        db.session.commit()
        
        return jsonify({
            "status": "success",
            "message": "Feedback submitted successfully"
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            "status": "fail",
            "message": f"Failed to submit feedback: {str(e)}"
        }), 500
