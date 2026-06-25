# notifications.py - Enhanced with multiple email templates
from flask_mail import Mail, Message
from flask import current_app
from threading import Thread
import os


class EmailService:
    def __init__(self, app=None):
        self.app = app
        self.mail = None
        if app:
            self.init_app(app)
    
    def init_app(self, app):
        # Email configuration (your existing config)
        app.config['MAIL_SERVER'] = 'smtp.gmail.com'
        app.config['MAIL_PORT'] = 587
        app.config['MAIL_USE_TLS'] = True
        app.config['MAIL_USE_SSL'] = False
        app.config['MAIL_USERNAME'] = 'varnitchourasiya27@gmail.com'
        app.config['MAIL_PASSWORD'] = 'kpxf jnfb vkuz fiys'  # Your App Password
        app.config['MAIL_DEFAULT_SENDER'] = 'varnitchourasiya27@gmail.com'
        
        self.mail = Mail(app)
        print("📧 Enhanced Email service initialized!")
    
    def send_async_email(self, app, msg):
        with app.app_context():
            try:
                self.mail.send(msg)
                print(f"✅ Email sent successfully")
            except Exception as e:
                print(f"❌ Email failed: {e}")
    
    def send_session_notification(self, patient_email, patient_name, session_data):
        """Daily morning reminder email"""
        try:
            subject = f"🌅 Today's Session - {session_data.get('therapy_name', 'Treatment')}"
            
            html_body = f"""
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="background: #2E7D32; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
                    <h1>🌅 Good Morning, {patient_name}!</h1>
                    <p style="margin: 0; opacity: 0.9;">Your wellness session is today</p>
                </div>
                
                <div style="background: white; padding: 30px; border: 1px solid #ddd; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #2E7D32;">📅 Today's Session Details</h2>
                    
                    <div style="background: #E8F5E8; padding: 20px; margin: 20px 0; border-radius: 8px; border-left: 4px solid #2E7D32;">
                        <h3 style="margin: 0 0 15px 0; color: #1B5E20;">🏥 {session_data.get('therapy_name', 'Therapy')}</h3>
                        <p style="margin: 5px 0;"><strong>📅 Date:</strong> {session_data.get('appointment_date', 'Today')}</p>
                        <p style="margin: 5px 0;"><strong>⏰ Time:</strong> {session_data.get('appointment_time', 'Check your schedule')}</p>
                        <p style="margin: 5px 0;"><strong>👨‍⚕️ Practitioner:</strong> {session_data.get('practitioner_name', 'Your Doctor')}</p>
                    </div>
                    
                    <h3 style="color: #2E7D32;">📋 Pre-Session Reminders</h3>
                    <ul style="line-height: 1.8;">
                        <li>🍽️ <strong>Fasting:</strong> Avoid eating 3-4 hours before your session</li>
                        <li>👕 <strong>Clothing:</strong> Wear comfortable, loose-fitting clothes</li>
                        <li>💧 <strong>Hydration:</strong> Drink plenty of water (but not 1 hour before)</li>
                        <li>⏰ <strong>Arrival:</strong> Please arrive 15 minutes early</li>
                        <li>📱 <strong>Contact:</strong> Call if you need to reschedule</li>
                    </ul>
                    
                    <div style="background: #FFF3E0; padding: 15px; margin: 20px 0; border-radius: 8px; border-left: 4px solid #FF9800;">
                        <p style="margin: 0;"><strong>💡 Tip:</strong> You'll receive another reminder 1 hour before your session!</p>
                    </div>
                </div>
                
                <div style="background: #F5F5F5; padding: 20px; text-align: center; border-radius: 0 0 10px 10px;">
                    <p><strong>🏥 Wellness Center</strong></p>
                    <p style="margin: 5px 0;">📞 +91-9999999999 | 📧 varnitchourasiya27@gmail.com</p>
                    <p style="font-size: 12px; color: #666; margin: 0;">We look forward to seeing you today! 🙏</p>
                </div>
            </div>
            """
            
            msg = Message(
                subject=subject,
                recipients=[patient_email],
                html=html_body
            )
            
            Thread(target=self.send_async_email, args=(current_app._get_current_object(), msg)).start()
            return True
            
        except Exception as e:
            print(f"❌ Daily email error: {e}")
            return False
    
    def send_hourly_reminder(self, patient_email, patient_name, session_data):
        """1-hour before reminder email"""
        try:
            subject = f"⏰ 1 Hour Reminder - {session_data.get('therapy_name', 'Session')} at {session_data.get('appointment_time')}"
            
            html_body = f"""
            <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px;">
                <div style="background: #FF9800; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
                    <h1>⏰ 1 Hour Reminder</h1>
                    <p style="margin: 0; font-size: 18px;">Hello {patient_name}!</p>
                </div>
                
                <div style="background: white; padding: 25px; border: 1px solid #ddd; border-radius: 0 0 10px 10px;">
                    <div style="text-align: center; background: #FFF3E0; padding: 20px; margin: 0 0 20px 0; border-radius: 8px;">
                        <h2 style="margin: 0; color: #E65100;">🏥 Your session starts in 1 hour!</h2>
                        <p style="font-size: 20px; margin: 10px 0; color: #BF360C;"><strong>{session_data.get('appointment_time', 'Soon')}</strong></p>
                        <p style="margin: 0; color: #5D4037;">{session_data.get('therapy_name', 'Treatment')}</p>
                    </div>
                    
                    <h3 style="color: #E65100;">🚀 Final Preparations:</h3>
                    <ul style="line-height: 1.8;">
                        <li>🚗 <strong>Leave now</strong> if you haven't already</li>
                        <li>📱 <strong>Phone on silent</strong> for your session</li>
                        <li>💧 <strong>Last chance</strong> for water (stop drinking now)</li>
                        <li>🧘‍♀️ <strong>Relax and prepare</strong> mentally</li>
                    </ul>
                    
                    <div style="background: #FFEBEE; padding: 15px; margin: 15px 0; border-radius: 8px; text-align: center;">
                        <p style="margin: 0; color: #C62828;"><strong>📞 Need to cancel? Call immediately: +91-9999999999</strong></p>
                    </div>
                </div>
                
                <div style="background: #F5F5F5; padding: 15px; text-align: center; border-radius: 0 0 10px 10px;">
                    <p style="margin: 0; font-size: 14px; color: #666;">See you soon! 🙏</p>
                </div>
            </div>
            """
            
            msg = Message(
                subject=subject,
                recipients=[patient_email],
                html=html_body
            )
            
            Thread(target=self.send_async_email, args=(current_app._get_current_object(), msg)).start()
            return True
            
        except Exception as e:
            print(f"❌ Hourly email error: {e}")
            return False
    
    def send_urgent_reminder(self, patient_email, patient_name, session_data):
        """Urgent 10-minute reminder email"""
        try:
            subject = f"🚨 URGENT - Session in 10 minutes! {session_data.get('therapy_name')}"
            
            html_body = f"""
            <div style="font-family: Arial, sans-serif; max-width: 400px; margin: 0 auto; padding: 15px;">
                <div style="background: #D32F2F; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
                    <h1 style="margin: 0;">🚨 URGENT REMINDER</h1>
                    <p style="margin: 10px 0 0 0; font-size: 16px;">Session starts in 10 minutes!</p>
                </div>
                
                <div style="background: white; padding: 20px; border: 1px solid #ddd; border-radius: 0 0 10px 10px;">
                    <div style="text-align: center; background: #FFEBEE; padding: 20px; margin: 0 0 15px 0; border-radius: 8px; border: 2px solid #F44336;">
                        <h2 style="margin: 0; color: #C62828;">⏰ {session_data.get('appointment_time')}</h2>
                        <p style="margin: 5px 0; font-weight: bold; color: #D32F2F;">{session_data.get('therapy_name')}</p>
                        <p style="margin: 0; font-size: 18px; color: #C62828;"><strong>Starting NOW!</strong></p>
                    </div>
                    
                    <div style="text-align: center;">
                        <p style="margin: 0; font-size: 14px; color: #666;">If you're not here yet, please call:</p>
                        <p style="margin: 5px 0; font-size: 20px; font-weight: bold; color: #D32F2F;">📞 +91-9999999999</p>
                    </div>
                </div>
            </div>
            """
            
            msg = Message(
                subject=subject,
                recipients=[patient_email],
                html=html_body
            )
            
            Thread(target=self.send_async_email, args=(current_app._get_current_object(), msg)).start()
            return True
            
        except Exception as e:
            print(f"❌ Urgent email error: {e}")
            return False


# Initialize service
email_service = EmailService()
