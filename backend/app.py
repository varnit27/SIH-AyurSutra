from flask import Flask 
from extensions import jwt
from models import db,User, Panchkarma,Appointment,Patient,Practitioner
from flask_cors import CORS
from werkzeug.security import generate_password_hash
from notifiactions import email_service
from email_scheduler import advanced_notifier
from dotenv import load_dotenv
import os

def create_app():
    load_dotenv()
    app = Flask(__name__)
    CORS(app)

    # PostgreSQL config
    app.config["SQLALCHEMY_DATABASE_URI"] = os.getenv("DATABASE_URL")
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET_KEY")

    # Initialize extensions
    db.init_app(app)
    jwt.init_app(app)
    email_service.init_app(app)
    advanced_notifier.init_app(app)

    from routes.auth import auth_bp
    from routes.appointments import appointments_bp
    from routes.patients import patients_bp
    from routes.practitioners import practitioners_bp
    
    app.register_blueprint(auth_bp)
    app.register_blueprint(appointments_bp)
    app.register_blueprint(patients_bp)  
    app.register_blueprint(practitioners_bp)

    with app.app_context():
        db.create_all()

    return app

app = create_app()




def seed_admin():
    with app.app_context():
        admin_email = os.getenv("ADMIN_EMAIL")
        admin_password = os.getenv("ADMIN_PASSWORD")
        existing_admin = User.query.filter_by(email=admin_email).first()
        if not existing_admin:
            admin = User(
                username="ADMIN",
                email=admin_email,
                password_hash=generate_password_hash(admin_password),
                role="admin"
            )
            db.session.add(admin)
            db.session.commit()
            print("Admin user created")
        else:
            print("Admin already exists")



if __name__ == "__main__":
    seed_admin()
    app.run(debug=True)
