from datetime import datetime
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

# Many-to-many: Resources <->
resource_event = db.Table(
    'resource_event',
    db.Column('resource_id', db.Integer, db.ForeignKey('resources.id'), primary_key=True),
    db.Column('event_id', db.Integer, db.ForeignKey('events.id'), primary_key=True)
)

# Many-to-many: Resources <-> Locations
resource_location = db.Table(
    'resource_location',
    db.Column('resource_id', db.Integer, db.ForeignKey('resources.id'), primary_key=True),
    db.Column('location_id', db.Integer, db.ForeignKey('locations.id'), primary_key=True)
)

# Many-to-many: Events <-> Locations
event_location = db.Table(
    'event_location',
    db.Column('event_id', db.Integer, db.ForeignKey('events.id'), primary_key=True),
    db.Column('location_id', db.Integer, db.ForeignKey('locations.id'), primary_key=True)
)


class Resource(db.Model):
    __tablename__ = 'resources'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(255), nullable=False)
    topic = db.Column(db.String(100))
    source = db.Column(db.String(255))
    description = db.Column(db.Text)
    published = db.Column(db.DateTime, default=datetime.utcnow)
    page = db.Column(db.Integer)
    per_page = db.Column(db.Integer)
    keywords = db.Column(db.JSON, default=[])

    # Relationships
    events = db.relationship('Event', secondary=resource_event, back_populates='resources')
    locations = db.relationship('Location', secondary=resource_location, back_populates='resources')

    def __repr__(self):
        return f"<Resource {self.title}>"

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "topic": self.topic,
            "source": self.source,
            "description": self.description,
            "published": self.published.isoformat() if self.published else None,
            "page": self.page,
            "per_page": self.per_page
        }


class Event(db.Model):
    __tablename__ = 'events'

    id = db.Column(db.Integer, primary_key=True)
    type = db.Column(db.String(100))
    severity = db.Column(db.Enum('very low', 'low', 'medium', 'high', 'severe', name='severity_level'))
    status = db.Column(db.Enum('active', 'resolved', name='current_status_of_event'))
    date = db.Column(db.Date)
    time = db.Column(db.Time)
    page = db.Column(db.Integer)
    per_page = db.Column(db.Integer)
    report_date = db.Column(db.Date)
    report_time = db.Column(db.Time)

    # Relationships
    resources = db.relationship('Resource', secondary=resource_event, back_populates='events')
    locations = db.relationship('Location', secondary=event_location, back_populates='events')

    def __repr__(self):
        return f"<Event {self.type} - {self.date}>"

    def to_dict(self):
        return {
            "id": self.id,
            "type": self.type,
            "severity": self.severity,
            "status": self.status,
            "date": self.date.isoformat() if self.date else None,
            "time": self.time.isoformat() if self.time else None,
            "page": self.page,
            "per_page": self.per_page,
            "report_date": self.report_date.isoformat() if self.report_date else None,
            "report_time": self.report_time.isoformat() if self.report_time else None
        }


class Location(db.Model):
    __tablename__ = 'locations'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    safety_score = db.Column(db.Integer)
    on_campus = db.Column(db.Boolean)
    risk = db.Column(db.String(2000))
    crime_rate = db.Column(db.Integer)
    limit = db.Column(db.Integer)
    page = db.Column(db.Integer)
    per_page = db.Column(db.Integer)
    
    
    # Relationships
    events = db.relationship('Event', secondary=event_location, back_populates='locations')
    resources = db.relationship('Resource', secondary=resource_location, back_populates='locations')

    def __repr__(self):
        return f"<Location {self.name}>"

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "safety_score": self.safety_score,
            "on_campus": self.on_campus,
            "risk": self.risk,
            "crime_rate": self.crime_rate,
            "limit": self.limit,
            "page": self.page,
            "per_page": self.per_page
        }

# ---------- LINKING HELPERS ----------
def link_event_to_location(event, location):
    if location not in event.locations:
        event.locations.append(location)

def link_resource_to_event(resource, event):
    if event not in resource.events:
        resource.events.append(event)

def link_resource_to_location(resource, location):
    if location not in resource.locations:
        resource.locations.append(location)
