from datetime import datetime
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

# Many-to-many: Resources <-> Events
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
    type = db.Column(db.Enum('guide', 'checklist', 'video', 'hotline', name='resource_type'))
    published = db.Column(db.DateTime, default=datetime.utcnow)
    last_updated = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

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
            "type": self.type,
            "published": self.published.isoformat() if self.published else None,
            "last_updated": self.last_updated.isoformat() if self.last_updated else None
        }


class Event(db.Model):
    __tablename__ = 'events'

    id = db.Column(db.Integer, primary_key=True)
    event_type = db.Column(db.String(100), nullable=False)  # e.g. 'crime', 'weather', 'traffic'
    description = db.Column(db.Text)
    date = db.Column(db.DateTime, default=datetime.utcnow)
    severity = db.Column(db.String(50))

    # Relationships
    resources = db.relationship('Resource', secondary=resource_event, back_populates='events')
    locations = db.relationship('Location', secondary=event_location, back_populates='events')

    def __repr__(self):
        return f"<Event {self.event_type} - {self.date}>"

    def to_dict(self):
        return {
            "id": self.id,
            "event_type": self.event_type,
            "description": self.description,
            "date": self.date.isoformat() if self.date else None,
            "severity": self.severity
        }


class Location(db.Model):
    __tablename__ = 'locations'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    neighborhood = db.Column(db.String(255))
    city = db.Column(db.String(255))
    safety_score = db.Column(db.Float)
    latitude = db.Column(db.Float)
    longitude = db.Column(db.Float)

    # Relationships
    events = db.relationship('Event', secondary=event_location, back_populates='locations')
    resources = db.relationship('Resource', secondary=resource_location, back_populates='locations')

    def __repr__(self):
        return f"<Location {self.name}>"

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "neighborhood": self.neighborhood,
            "city": self.city,
            "safety_score": self.safety_score,
            "latitude": self.latitude,
            "longitude": self.longitude
        }
