from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from models import db, User, Patient, Practitioner
from datetime import datetime, date

auth_bp = Blueprint("auth", __name__, url_prefix="/api")

def get_current_user():
    user_id = get_jwt_identity()
    return User.query.get(user_id)

def require_role(*roles):
    user = get_current_user()
    if not user or user.role not in roles:
        return None, (jsonify({"status": "fail", "message": "Unauthorized access"}), 403)
    return user, None

def parse_iso_date(s: str | None) -> date | None:
    if not s:
        return None
    for fmt in ("%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y"):
        try:
            return datetime.strptime(s, fmt).date()
        except ValueError:
            continue
    raise ValueError("Invalid date format; expected YYYY-MM-DD")

@auth_bp.route("/home", methods=["GET"])
def home():
    return jsonify({
        "message": "Welcome to the Home API 🚀",
        "status": "success"
    })

@auth_bp.route("/debug/token", methods=["GET"])
@jwt_required()
def debug_token():
    """Debug JWT token"""
    user = get_current_user()
    
    return jsonify({
        "status": "success",
        "data": {
            "user_id": user.id if user else None,
            "username": user.username if user else None,
            "role": user.role if user else None,
            "token_identity": get_jwt_identity()
        }
    })

# ---------- Authentication Routes ----------

@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json() or {}

    username = data.get("username")
    email = data.get("email")
    password = data.get("password")
    phoneno = data.get("phoneno")
    gender = data.get("gender")
    role = data.get("role")

    try:
        dob = parse_iso_date(data.get("dob"))
    except ValueError as e:
        return jsonify({"status": "fail", "message": str(e)}), 400

    if not username or not email or not password:
        return jsonify({"status": "fail", "message": "Missing required fields"}), 400

    if User.query.filter((User.username == username) | (User.email == email)).first():
        return jsonify({"status": "fail", "message": "User with this username/email already exists"}), 400

    user = User(
        username=username,
        email=email,
        phoneno=phoneno,
        dob=dob,
        gender=gender,
        role=role  
    )
    user.set_password(password)
    db.session.add(user)
    db.session.commit()

    if role == "patient":
        patient = Patient(
            user_id=user.id,
            medical_history=data.get("medical_history"),
            blood_group=data.get("blood_group"),
            emergency_contact_phone=data.get("emergency_contact_phone"),
        )
        db.session.add(patient)

    elif role == "practitioner":
        practitioner = Practitioner(
            user_id=user.id,
            specialization=data.get("specialization"),
            experience_years=data.get("experience_years"),
            license_no=data.get("license_no"),
            qualification=data.get("qualification"),
            clinic_address=data.get("clinic_address"),
            consultation_fee=data.get("consultation_fee"),
        )
        db.session.add(practitioner)

    elif role == "admin":
        if User.query.filter_by(role="admin").first():
            return jsonify({"status": "fail", "message": "Admin already exists"}), 400

    db.session.commit()
    
    return jsonify({"status": "success", "message": "User registered successfully"}), 201

@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"status": "fail", "message": "Email and password required"}), 400

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({"status": "fail", "message": "Invalid credentials"}), 401

    additional_claims = {"role": user.role}
    access_token = create_access_token(identity=str(user.id), additional_claims=additional_claims)

    return jsonify({
        "status": "success",
        "access_token": access_token,
        "role": user.role
    }), 200

@auth_bp.route("/user/profile", methods=["GET"])
@jwt_required()
def get_user_profile():
    """Get current user's complete profile data"""
    
    user, err = require_role("patient", "practitioner", "admin")
    if err: return err
    
    user_data = {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "phoneno": user.phoneno,
        "dob": user.dob.isoformat() if user.dob else None,
        "gender": user.gender,
        "role": user.role,
        "is_active": user.is_active,
        "created_at": user.created_at.isoformat()
    }
    
    # Add role-specific data
    if user.role == "patient":
        patient = Patient.query.filter_by(user_id=user.id).first()
        if patient:
            user_data.update({
                # REMOVED: "therapist_gender_pref" (handled during booking)
                "medical_history": patient.medical_history,
                "blood_group": patient.blood_group,
                "emergency_contact_phone": patient.emergency_contact_phone
            })
    
    elif user.role == "practitioner":
        practitioner = Practitioner.query.filter_by(user_id=user.id).first()
        if practitioner:
            user_data.update({
                "specialization": practitioner.specialization,
                "experience_years": practitioner.experience_years,
                "license_no": practitioner.license_no,
                "qualification": practitioner.qualification,
                "clinic_address": practitioner.clinic_address,
                "consultation_fee": practitioner.consultation_fee,
                "availability_status": practitioner.availability_status
            })
    
    return jsonify({
        "status": "success",
        "data": user_data
    })
