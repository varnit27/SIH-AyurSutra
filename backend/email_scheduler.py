# email_scheduler.py - Enhanced with multiple triggers
from datetime import date, datetime, time, timedelta
from models import Appointment, Patient, User, Practitioner, Panchkarma
from notifiactions import email_service
import schedule
import time as time_module
import threading


class AdvancedNotifier:
    def __init__(self, app=None):
        self.app = app
        if app:
            self.init_app(app)
    
    def init_app(self, app):
        self.app = app
        
        # Schedule multiple email triggers
        schedule.every().day.at("08:00").do(self.send_daily_reminders)      # Morning reminder
        schedule.every().hour.do(self.send_hourly_reminders)               # 1-hour before reminders
        schedule.every(10).minutes.do(self.send_urgent_reminders)          # 10-min before (urgent)
        
        # Start scheduler
        scheduler_thread = threading.Thread(target=self.run_scheduler)
        scheduler_thread.daemon = True
        scheduler_thread.start()
        
        print("📅 Enhanced Email Scheduler Started:")
        print("   🌅 8:00 AM - Daily session reminders")
        print("   ⏰ Every hour - 1-hour before reminders") 
        print("   🚨 Every 10 min - Urgent reminders")
    
    def run_scheduler(self):
        while True:
            schedule.run_pending()
            time_module.sleep(30)  # Check every 30 seconds
    
    def send_daily_reminders(self):
        """Send morning reminders for today's sessions"""
        with self.app.app_context():
            try:
                today = date.today()
                print(f"🌅 Sending daily reminders for {today}")
                
                today_sessions = Appointment.query.filter(
                    Appointment.appointment_date == today,
                    Appointment.status.in_(['scheduled', 'confirmed'])
                ).all()
                
                sent = 0
                for appointment in today_sessions:
                    if self.send_daily_session_email(appointment):
                        sent += 1
                
                print(f"✅ Daily reminders sent: {sent}/{len(today_sessions)}")
                return sent
                
            except Exception as e:
                print(f"❌ Daily reminder error: {e}")
                return 0
    
    def send_hourly_reminders(self):
        """Send reminders 1 hour before sessions"""
        with self.app.app_context():
            try:
                now = datetime.now()
                one_hour_later = now + timedelta(hours=1)
                
                print(f"⏰ Checking for sessions at {one_hour_later.strftime('%H:%M')}")
                
                # Find appointments starting in the next hour
                upcoming_sessions = Appointment.query.filter(
                    Appointment.appointment_date == date.today(),
                    Appointment.appointment_time >= one_hour_later.time(),
                    Appointment.appointment_time <= (one_hour_later + timedelta(minutes=30)).time(),
                    Appointment.status.in_(['scheduled', 'confirmed'])
                ).all()
                
                sent = 0
                for appointment in upcoming_sessions:
                    if self.send_hourly_reminder_email(appointment):
                        sent += 1
                
                if sent > 0:
                    print(f"⏰ 1-hour reminders sent: {sent}")
                
                return sent
                
            except Exception as e:
                print(f"❌ Hourly reminder error: {e}")
                return 0
    
    def send_urgent_reminders(self):
        """Send urgent reminders 10 minutes before sessions"""
        with self.app.app_context():
            try:
                now = datetime.now()
                ten_min_later = now + timedelta(minutes=10)
                
                # Find appointments starting in 5-15 minutes
                urgent_sessions = Appointment.query.filter(
                    Appointment.appointment_date == date.today(),
                    Appointment.appointment_time >= ten_min_later.time(),
                    Appointment.appointment_time <= (ten_min_later + timedelta(minutes=10)).time(),
                    Appointment.status.in_(['scheduled', 'confirmed'])
                ).all()
                
                sent = 0
                for appointment in urgent_sessions:
                    if self.send_urgent_reminder_email(appointment):
                        sent += 1
                
                if sent > 0:
                    print(f"🚨 Urgent reminders sent: {sent}")
                
                return sent
                
            except Exception as e:
                print(f"❌ Urgent reminder error: {e}")
                return 0
    
    def send_daily_session_email(self, appointment):
        """Send daily morning reminder"""
        try:
            patient = appointment.patient
            user = patient.user if patient else None
            practitioner = appointment.practitioner  
            prac_user = practitioner.user if practitioner else None
            therapy = appointment.therapy
            
            if not user or not user.email:
                return False
            
            session_data = {
                'therapy_name': therapy.therapy_name if therapy else 'Ayurveda Treatment',
                'appointment_date': appointment.appointment_date.strftime('%A, %B %d, %Y'),
                'appointment_time': appointment.appointment_time.strftime('%I:%M %p'),
                'practitioner_name': prac_user.username if prac_user else 'Your Practitioner',
                'email_type': 'daily_reminder'
            }
            
            success = email_service.send_session_notification(
                patient_email=user.email,
                patient_name=user.username,
                session_data=session_data
            )
            
            if success:
                print(f"🌅 Daily reminder sent to {user.email}")
            
            return success
            
        except Exception as e:
            print(f"❌ Daily email error: {e}")
            return False
    
    def send_hourly_reminder_email(self, appointment):
        """Send 1-hour before reminder"""
        try:
            patient = appointment.patient
            user = patient.user if patient else None
            practitioner = appointment.practitioner  
            prac_user = practitioner.user if practitioner else None
            therapy = appointment.therapy
            
            if not user or not user.email:
                return False
            
            session_data = {
                'therapy_name': therapy.therapy_name if therapy else 'Ayurveda Treatment',
                'appointment_date': 'Today',
                'appointment_time': appointment.appointment_time.strftime('%I:%M %p'),
                'practitioner_name': prac_user.username if prac_user else 'Your Practitioner',
                'email_type': 'one_hour_reminder'
            }
            
            success = email_service.send_hourly_reminder(
                patient_email=user.email,
                patient_name=user.username,
                session_data=session_data
            )
            
            if success:
                print(f"⏰ 1-hour reminder sent to {user.email}")
            
            return success
            
        except Exception as e:
            print(f"❌ Hourly email error: {e}")
            return False
    
    def send_urgent_reminder_email(self, appointment):
        """Send urgent 10-minute reminder"""
        try:
            patient = appointment.patient
            user = patient.user if patient else None
            therapy = appointment.therapy
            
            if not user or not user.email:
                return False
            
            session_data = {
                'therapy_name': therapy.therapy_name if therapy else 'Treatment',
                'appointment_time': appointment.appointment_time.strftime('%I:%M %p'),
                'email_type': 'urgent_reminder'
            }
            
            success = email_service.send_urgent_reminder(
                patient_email=user.email,
                patient_name=user.username,
                session_data=session_data
            )
            
            if success:
                print(f"🚨 Urgent reminder sent to {user.email}")
            
            return success
            
        except Exception as e:
            print(f"❌ Urgent email error: {e}")
            return False
    
    def send_test_all_triggers(self):
        """Manual test for all triggers"""
        print("🧪 Testing all email triggers...")
        daily = self.send_daily_reminders()
        hourly = self.send_hourly_reminders()
        urgent = self.send_urgent_reminders()
        
        return {
            'daily_reminders': daily,
            'hourly_reminders': hourly,
            'urgent_reminders': urgent,
            'total_sent': daily + hourly + urgent
        }


# Initialize
advanced_notifier = AdvancedNotifier()
