# routes/admin.py - Complete Admin Dashboard Backend
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, User, Patient, Practitioner, Appointment, Panchkarma
from datetime import datetime, date, timedelta
from sqlalchemy import func, and_, or_
from collections import defaultdict

admin_bp = Blueprint('admin', __name__)

def require_admin():
    """Helper to ensure user is admin"""
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)
    
    if not user or user.role != 'admin':
        return jsonify({'status': 'fail', 'message': 'Admin access required'}), 403
    
    return user

# ==================== DASHBOARD OVERVIEW ====================

@admin_bp.route('/dashboard/overview', methods=['GET'])
@jwt_required()
def admin_overview():
    """Get complete dashboard overview stats"""
    admin_user = require_admin()
    if isinstance(admin_user, tuple):  # Error response
        return admin_user
    
    try:
        today = date.today()
        this_month = today.replace(day=1)
        last_month = (this_month - timedelta(days=1)).replace(day=1)
        
        # Core Statistics
        total_patients = Patient.query.count()
        total_practitioners = Practitioner.query.count()
        total_therapies = Panchkarma.query.count()
        
        # Appointment Statistics
        total_appointments = Appointment.query.count()
        today_appointments = Appointment.query.filter(
            Appointment.appointment_date == today
        ).count()
        
        pending_appointments = Appointment.query.filter(
            Appointment.status == 'scheduled'
        ).count()
        
        completed_appointments = Appointment.query.filter(
            Appointment.status == 'completed'
        ).count()
        
        # Revenue Calculations (if you have pricing)
        month_appointments = Appointment.query.filter(
            and_(
                Appointment.appointment_date >= this_month,
                Appointment.appointment_date < today + timedelta(days=30)
            )
        ).count()
        
        # Recent Activity
        recent_patients = User.query.filter_by(role='patient').order_by(
            User.created_at.desc()
        ).limit(5).all()
        
        recent_appointments = db.session.query(Appointment, Patient, User, Panchkarma).join(
            Patient, Appointment.patient_id == Patient.id
        ).join(
            User, Patient.user_id == User.id
        ).join(
            Panchkarma, Appointment.therapy_id == Panchkarma.id
        ).order_by(Appointment.created_at.desc()).limit(10).all()
        
        # Monthly Growth
        last_month_patients = Patient.query.join(User).filter(
            User.created_at >= last_month,
            User.created_at < this_month
        ).count()
        
        this_month_patients = Patient.query.join(User).filter(
            User.created_at >= this_month
        ).count()
        
        patient_growth = ((this_month_patients - last_month_patients) / max(last_month_patients, 1)) * 100
        
        return jsonify({
            'status': 'success',
            'data': {
                'overview': {
                    'total_patients': total_patients,
                    'total_practitioners': total_practitioners,
                    'total_therapies': total_therapies,
                    'total_appointments': total_appointments,
                    'today_appointments': today_appointments,
                    'pending_appointments': pending_appointments,
                    'completed_appointments': completed_appointments,
                    'patient_growth': round(patient_growth, 1),
                    'month_appointments': month_appointments
                },
                'recent_patients': [{
                    'id': user.id,
                    'name': user.username,
                    'email': user.email,
                    'phone': user.phoneno,
                    'joined': user.created_at.strftime('%Y-%m-%d') if user.created_at else 'Unknown'
                } for user in recent_patients],
                'recent_appointments': [{
                    'id': apt.id,
                    'patient_name': user.username,
                    'therapy': therapy.therapy_name,
                    'date': apt.appointment_date.strftime('%Y-%m-%d'),
                    'time': apt.appointment_time.strftime('%H:%M'),
                    'status': apt.status
                } for apt, patient, user, therapy in recent_appointments]
            }
        }), 200
        
    except Exception as e:
        return jsonify({'status': 'fail', 'message': str(e)}), 500

# ==================== PATIENT MANAGEMENT ====================

@admin_bp.route('/patients', methods=['GET'])
@jwt_required()
def get_all_patients():
    """Get all patients with detailed info"""
    admin_user = require_admin()
    if isinstance(admin_user, tuple):
        return admin_user
    
    try:
        # Get query parameters
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        search = request.args.get('search', '')
        
        # Base query
        query = db.session.query(Patient, User).join(User, Patient.user_id == User.id)
        
        # Apply search filter
        if search:
            query = query.filter(
                or_(
                    User.username.ilike(f'%{search}%'),
                    User.email.ilike(f'%{search}%'),
                    User.phoneno.ilike(f'%{search}%')
                )
            )
        
        # Pagination
        patients_paginated = query.paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        patients_data = []
        for patient, user in patients_paginated.items:
            # Get appointment stats
            appointment_count = Appointment.query.filter_by(patient_id=patient.id).count()
            last_appointment = Appointment.query.filter_by(
                patient_id=patient.id
            ).order_by(Appointment.appointment_date.desc()).first()
            
            patients_data.append({
                'id': patient.id,
                'user_id': user.id,
                'name': user.username,
                'email': user.email,
                'phone': user.phoneno,
                'joined_date': user.created_at.strftime('%Y-%m-%d') if user.created_at else 'Unknown',
                'total_appointments': appointment_count,
                'last_appointment': last_appointment.appointment_date.strftime('%Y-%m-%d') if last_appointment else None,
                'status': 'active' if appointment_count > 0 else 'inactive'
            })
        
        return jsonify({
            'status': 'success',
            'data': {
                'patients': patients_data,
                'pagination': {
                    'page': patients_paginated.page,
                    'pages': patients_paginated.pages,
                    'per_page': patients_paginated.per_page,
                    'total': patients_paginated.total
                }
            }
        }), 200
        
    except Exception as e:
        return jsonify({'status': 'fail', 'message': str(e)}), 500

@admin_bp.route('/patients/<int:patient_id>', methods=['GET'])
@jwt_required()
def get_patient_details(patient_id):
    """Get detailed patient information"""
    admin_user = require_admin()
    if isinstance(admin_user, tuple):
        return admin_user
    
    try:
        patient = Patient.query.get(patient_id)
        if not patient:
            return jsonify({'status': 'fail', 'message': 'Patient not found'}), 404
        
        user = patient.user
        appointments = db.session.query(Appointment, Panchkarma, Practitioner, User).join(
            Panchkarma, Appointment.therapy_id == Panchkarma.id
        ).join(
            Practitioner, Appointment.practitioner_id == Practitioner.id
        ).join(
            User, Practitioner.user_id == User.id
        ).filter(Appointment.patient_id == patient_id).order_by(
            Appointment.appointment_date.desc()
        ).all()
        
        return jsonify({
            'status': 'success',
            'data': {
                'patient_info': {
                    'id': patient.id,
                    'name': user.username,
                    'email': user.email,
                    'phone': user.phoneno,
                    'joined_date': user.created_at.strftime('%Y-%m-%d') if user.created_at else 'Unknown'
                },
                'appointments': [{
                    'id': apt.id,
                    'therapy': therapy.therapy_name,
                    'practitioner': prac_user.username,
                    'date': apt.appointment_date.strftime('%Y-%m-%d'),
                    'time': apt.appointment_time.strftime('%H:%M'),
                    'status': apt.status,
                    'notes': getattr(apt, 'notes', '') or ''
                } for apt, therapy, practitioner, prac_user in appointments],
                'statistics': {
                    'total_appointments': len(appointments),
                    'completed_sessions': len([a for a, _, _, _ in appointments if a.status == 'completed']),
                    'upcoming_sessions': len([a for a, _, _, _ in appointments if a.status in ['scheduled', 'confirmed']])
                }
            }
        }), 200
        
    except Exception as e:
        return jsonify({'status': 'fail', 'message': str(e)}), 500

# ==================== PRACTITIONER MANAGEMENT ====================

@admin_bp.route('/practitioners', methods=['GET'])
@jwt_required()
def get_all_practitioners():
    """Get all practitioners with stats"""
    admin_user = require_admin()
    if isinstance(admin_user, tuple):
        return admin_user
    
    try:
        practitioners = db.session.query(Practitioner, User).join(
            User, Practitioner.user_id == User.id
        ).all()
        
        practitioners_data = []
        for practitioner, user in practitioners:
            # Get practitioner stats
            total_appointments = Appointment.query.filter_by(
                practitioner_id=practitioner.id
            ).count()
            
            completed_appointments = Appointment.query.filter_by(
                practitioner_id=practitioner.id, status='completed'
            ).count()
            
            this_month_appointments = Appointment.query.filter(
                and_(
                    Appointment.practitioner_id == practitioner.id,
                    Appointment.appointment_date >= date.today().replace(day=1)
                )
            ).count()
            
            practitioners_data.append({
                'id': practitioner.id,
                'user_id': user.id,
                'name': user.username,
                'email': user.email,
                'phone': user.phoneno,
                'specialization': getattr(practitioner, 'specialization', 'General'),
                'joined_date': user.created_at.strftime('%Y-%m-%d') if user.created_at else 'Unknown',
                'total_appointments': total_appointments,
                'completed_appointments': completed_appointments,
                'this_month_appointments': this_month_appointments,
                'success_rate': round((completed_appointments / max(total_appointments, 1)) * 100, 1)
            })
        
        return jsonify({
            'status': 'success',
            'data': {'practitioners': practitioners_data}
        }), 200
        
    except Exception as e:
        return jsonify({'status': 'fail', 'message': str(e)}), 500

# ==================== APPOINTMENT MANAGEMENT ====================

@admin_bp.route('/appointments', methods=['GET'])
@jwt_required()
def get_all_appointments():
    """Get all appointments with filters"""
    admin_user = require_admin()
    if isinstance(admin_user, tuple):
        return admin_user
    
    try:
        # Get query parameters
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        status = request.args.get('status', '')
        date_from = request.args.get('date_from', '')
        date_to = request.args.get('date_to', '')
        
        # Base query
        query = db.session.query(
            Appointment, Patient, User, Panchkarma, Practitioner, 
            User.label('practitioner_user')
        ).join(
            Patient, Appointment.patient_id == Patient.id
        ).join(
            User, Patient.user_id == User.id
        ).join(
            Panchkarma, Appointment.therapy_id == Panchkarma.id
        ).join(
            Practitioner, Appointment.practitioner_id == Practitioner.id
        ).join(
            User.label('practitioner_user'), Practitioner.user_id == User.id
        )
        
        # Apply filters
        if status:
            query = query.filter(Appointment.status == status)
        
        if date_from:
            query = query.filter(Appointment.appointment_date >= datetime.strptime(date_from, '%Y-%m-%d').date())
        
        if date_to:
            query = query.filter(Appointment.appointment_date <= datetime.strptime(date_to, '%Y-%m-%d').date())
        
        # Order by date
        query = query.order_by(Appointment.appointment_date.desc())
        
        # Pagination
        appointments_paginated = query.paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        appointments_data = []
        for apt, patient, user, therapy, practitioner, prac_user in appointments_paginated.items:
            appointments_data.append({
                'id': apt.id,
                'patient_name': user.username,
                'patient_phone': user.phoneno,
                'practitioner_name': prac_user.username,
                'therapy_name': therapy.therapy_name,
                'appointment_date': apt.appointment_date.strftime('%Y-%m-%d'),
                'appointment_time': apt.appointment_time.strftime('%H:%M'),
                'status': apt.status,
                'created_at': apt.created_at.strftime('%Y-%m-%d %H:%M') if apt.created_at else 'Unknown'
            })
        
        return jsonify({
            'status': 'success',
            'data': {
                'appointments': appointments_data,
                'pagination': {
                    'page': appointments_paginated.page,
                    'pages': appointments_paginated.pages,
                    'per_page': appointments_paginated.per_page,
                    'total': appointments_paginated.total
                }
            }
        }), 200
        
    except Exception as e:
        return jsonify({'status': 'fail', 'message': str(e)}), 500

@admin_bp.route('/appointments/<int:appointment_id>/status', methods=['PUT'])
@jwt_required()
def update_appointment_status(appointment_id):
    """Update appointment status"""
    admin_user = require_admin()
    if isinstance(admin_user, tuple):
        return admin_user
    
    try:
        data = request.get_json()
        new_status = data.get('status')
        
        if new_status not in ['scheduled', 'confirmed', 'completed', 'cancelled', 'no_show']:
            return jsonify({'status': 'fail', 'message': 'Invalid status'}), 400
        
        appointment = Appointment.query.get(appointment_id)
        if not appointment:
            return jsonify({'status': 'fail', 'message': 'Appointment not found'}), 404
        
        appointment.status = new_status
        appointment.updated_at = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify({
            'status': 'success',
            'message': f'Appointment status updated to {new_status}',
            'data': {'appointment_id': appointment_id, 'new_status': new_status}
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'status': 'fail', 'message': str(e)}), 500

# ==================== THERAPY MANAGEMENT ====================

@admin_bp.route('/therapies', methods=['GET'])
@jwt_required()
def get_all_therapies():
    """Get all therapies with booking stats"""
    admin_user = require_admin()
    if isinstance(admin_user, tuple):
        return admin_user
    
    try:
        therapies = Panchkarma.query.all()
        
        therapies_data = []
        for therapy in therapies:
            # Get booking stats
            total_bookings = Appointment.query.filter_by(therapy_id=therapy.id).count()
            completed_bookings = Appointment.query.filter_by(
                therapy_id=therapy.id, status='completed'
            ).count()
            
            this_month_bookings = Appointment.query.filter(
                and_(
                    Appointment.therapy_id == therapy.id,
                    Appointment.appointment_date >= date.today().replace(day=1)
                )
            ).count()
            
            therapies_data.append({
                'id': therapy.id,
                'therapy_name': therapy.therapy_name,
                'description': therapy.description,
                'no_of_sessions': therapy.no_of_sessions,
                'session_duration': therapy.session_duration,
                'total_bookings': total_bookings,
                'completed_bookings': completed_bookings,
                'this_month_bookings': this_month_bookings,
                'success_rate': round((completed_bookings / max(total_bookings, 1)) * 100, 1)
            })
        
        return jsonify({
            'status': 'success',
            'data': {'therapies': therapies_data}
        }), 200
        
    except Exception as e:
        return jsonify({'status': 'fail', 'message': str(e)}), 500

@admin_bp.route('/therapies', methods=['POST'])
@jwt_required()
def create_therapy():
    """Create new therapy"""
    admin_user = require_admin()
    if isinstance(admin_user, tuple):
        return admin_user
    
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['therapy_name', 'description', 'no_of_sessions', 'session_duration']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'status': 'fail', 'message': f'{field} is required'}), 400
        
        # Check if therapy name already exists
        existing_therapy = Panchkarma.query.filter_by(
            therapy_name=data['therapy_name']
        ).first()
        
        if existing_therapy:
            return jsonify({'status': 'fail', 'message': 'Therapy name already exists'}), 400
        
        # Create new therapy
        new_therapy = Panchkarma(
            therapy_name=data['therapy_name'],
            description=data['description'],
            no_of_sessions=int(data['no_of_sessions']),
            session_duration=int(data['session_duration'])
        )
        
        db.session.add(new_therapy)
        db.session.commit()
        
        return jsonify({
            'status': 'success',
            'message': 'Therapy created successfully',
            'data': {
                'id': new_therapy.id,
                'therapy_name': new_therapy.therapy_name,
                'description': new_therapy.description,
                'no_of_sessions': new_therapy.no_of_sessions,
                'session_duration': new_therapy.session_duration
            }
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'status': 'fail', 'message': str(e)}), 500

# ==================== ANALYTICS & REPORTS ====================

@admin_bp.route('/analytics/monthly', methods=['GET'])
@jwt_required()
def monthly_analytics():
    """Get monthly analytics data"""
    admin_user = require_admin()
    if isinstance(admin_user, tuple):
        return admin_user
    
    try:
        # Get last 12 months of data
        today = date.today()
        months_data = []
        
        for i in range(12):
            month_date = today.replace(day=1) - timedelta(days=30*i)
            next_month = month_date + timedelta(days=32)
            next_month = next_month.replace(day=1)
            
            # Count appointments for this month
            month_appointments = Appointment.query.filter(
                and_(
                    Appointment.appointment_date >= month_date,
                    Appointment.appointment_date < next_month
                )
            ).count()
            
            # Count new patients for this month
            month_patients = Patient.query.join(User).filter(
                and_(
                    User.created_at >= month_date,
                    User.created_at < next_month
                )
            ).count()
            
            months_data.insert(0, {
                'month': month_date.strftime('%Y-%m'),
                'month_name': month_date.strftime('%B %Y'),
                'appointments': month_appointments,
                'new_patients': month_patients
            })
        
        # Popular therapies
        popular_therapies = db.session.query(
            Panchkarma.therapy_name,
            func.count(Appointment.id).label('booking_count')
        ).join(
            Appointment, Panchkarma.id == Appointment.therapy_id
        ).group_by(
            Panchkarma.therapy_name
        ).order_by(
            func.count(Appointment.id).desc()
        ).limit(10).all()
        
        return jsonify({
            'status': 'success',
            'data': {
                'monthly_data': months_data,
                'popular_therapies': [
                    {'name': therapy, 'bookings': count}
                    for therapy, count in popular_therapies
                ]
            }
        }), 200
        
    except Exception as e:
        return jsonify({'status': 'fail', 'message': str(e)}), 500

# ==================== SYSTEM MANAGEMENT ====================

@admin_bp.route('/system/users', methods=['GET'])
@jwt_required()
def get_all_users():
    """Get all system users"""
    admin_user = require_admin()
    if isinstance(admin_user, tuple):
        return admin_user
    
    try:
        users = User.query.all()
        
        users_data = []
        for user in users:
            users_data.append({
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'phone': user.phoneno,
                'role': user.role,
                'created_at': user.created_at.strftime('%Y-%m-%d %H:%M') if user.created_at else 'Unknown',
                'is_active': True  # You can add an active field to User model
            })
        
        return jsonify({
            'status': 'success',
            'data': {'users': users_data}
        }), 200
        
    except Exception as e:
        return jsonify({'status': 'fail', 'message': str(e)}), 500

@admin_bp.route('/system/backup', methods=['POST'])
@jwt_required()
def create_backup():
    """Create system backup"""
    admin_user = require_admin()
    if isinstance(admin_user, tuple):
        return admin_user
    
    try:
        import shutil
        import os
        from datetime import datetime
        
        # Create backup filename with timestamp
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        backup_filename = f'wellness_backup_{timestamp}.db'
        backup_path = f'backups/{backup_filename}'
        
        # Create backups directory if it doesn't exist
        os.makedirs('backups', exist_ok=True)
        
        # Copy database file
        shutil.copy2('wellness.db', backup_path)
        
        return jsonify({
            'status': 'success',
            'message': 'Backup created successfully',
            'data': {
                'backup_filename': backup_filename,
                'backup_path': backup_path,
                'created_at': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
            }
        }), 200
        
    except Exception as e:
        return jsonify({'status': 'fail', 'message': str(e)}), 500
