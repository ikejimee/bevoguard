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
    external_id = db.Column(db.String(64), unique=True, index=True)
    title = db.Column(db.String(255), nullable=False)
    topic = db.Column(db.String(100))
    source = db.Column(db.String(255))
    type = db.Column(db.String(32), nullable=True)
    published = db.Column(db.DateTime, default=datetime.utcnow)
    last_updated = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    keywords = db.Column(db.JSON)
    page = db.Column(db.Integer)
    per_page = db.Column(db.Integer)

    # Relationships
    events = db.relationship('Event', secondary=resource_event, back_populates='resources')
    locations = db.relationship('Location', secondary=resource_location, back_populates='resources')

    def __repr__(self):
        return f"<Resource {self.title}>"

    def to_dict(self):
        return {
            "id": self.id,
            "external_id": self.external_id,
            "title": self.title,
            "topic": self.topic,
            "source": self.source,
            "type": self.type,
            "published": self.published.isoformat() if self.published else None,
            "last_updated": self.last_updated.isoformat() if self.last_updated else None,
            "keywords": self.keywords or [],
            "page": self.page,
            "per_page": self.per_page
        }


class Event(db.Model):
    __tablename__ = 'events'

    id = db.Column(db.Integer, primary_key=True)
    external_id = db.Column(db.String(64), unique=True, index=True)
    type = db.Column(db.Enum('crime', 'traffic', 'weather', name='event_type'))
    severity = db.Column(db.Enum('very low', 'low', 'medium', 'high', 'severe', name='severity_level'))
    status = db.Column(db.Enum('active', 'resolved', name='current_status_of_event'))
    date_from = db.Column(db.DateTime, default=datetime.utcnow)
    date_to = db.Column(db.DateTime, default=datetime.utcnow)
    page = db.Column(db.Integer)
    per_page = db.Column(db.Integer)

    # Relationships
    resources = db.relationship('Resource', secondary=resource_event, back_populates='events')
    locations = db.relationship('Location', secondary=event_location, back_populates='events')

    def __repr__(self):
        return f"<Event {self.type} - {self.date_from}>"

    def to_dict(self):
        return {
            "id": self.id,
            "external_id": self.external_id,
            "type": self.type,
            "severity": self.severity,
            "status": self.status,
            "date_from": self.date_from.isoformat() if self.date_from else None,
            "date_to": self.date_to.isoformat() if self.date_to else None,
            "page": self.page,
            "per_page": self.per_page
        }


class Location(db.Model):
    __tablename__ = 'locations'

    id = db.Column(db.Integer, primary_key=True)
    external_id = db.Column(db.String(64), unique=True, index=True)
    name = db.Column(db.String(255), nullable=False)
    city = db.Column(db.String(255))
    limit = db.Column(db.Integer)
    safety_score = db.Column(db.Integer)
    type = db.Column(db.Enum('neighbourhood', 'street', 'district', name='location_type'))
    risk = db.Column(db.String(255))
    latitude = db.Column(db.Float)
    longitude = db.Column(db.Float)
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
            "external_id": self.external_id,
            "name": self.name,
            "city": self.city,
            "limit": self.limit,
            "safety_score": self.safety_score,
            "type": self.type,
            "risk": self.risk,
            "latitude": self.latitude,
            "longitude": self.longitude,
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
