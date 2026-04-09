from __future__ import annotations

import json

from .extensions import db


class FeaturedBike(db.Model):
    __tablename__ = "featured_bikes"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(255), nullable=False)
    image_path = db.Column(db.String(255), nullable=False)
    description_json = db.Column(db.Text, nullable=False)
    display_order = db.Column(db.Integer, nullable=False, default=0)

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "title": self.title,
            "image": self.image_path,
            "description": json.loads(self.description_json),
            "displayOrder": self.display_order,
        }


class CatalogBike(db.Model):
    __tablename__ = "catalog_bikes"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    brand = db.Column(db.String(255), nullable=False)
    category = db.Column(db.String(255), nullable=False)
    model_year = db.Column(db.Integer, nullable=False)
    price = db.Column(db.Float, nullable=False)

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "brand": self.brand,
            "category": self.category,
            "year": self.model_year,
            "price": self.price,
        }


class Quiz(db.Model):
    __tablename__ = "quizzes"

    id = db.Column(db.Integer, primary_key=True)
    quiz_type = db.Column(db.String(1), nullable=False)
    title = db.Column(db.Text, nullable=False)
    tasks = db.relationship(
        "QuizTask",
        back_populates="quiz",
        order_by="QuizTask.position",
        cascade="all, delete-orphan",
    )

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "type": self.quiz_type,
            "title": self.title,
            "tasks": [task.to_dict() for task in self.tasks],
        }


class QuizTask(db.Model):
    __tablename__ = "quiz_tasks"

    id = db.Column(db.Integer, primary_key=True)
    quiz_id = db.Column(db.Integer, db.ForeignKey("quizzes.id"), nullable=False)
    position = db.Column(db.Integer, nullable=False)
    question = db.Column(db.Text, nullable=False)
    answer = db.Column(db.Text, nullable=False)
    options_json = db.Column(db.Text, nullable=True)

    quiz = db.relationship("Quiz", back_populates="tasks")

    def to_dict(self) -> dict:
        payload = {
            "question": self.question,
            "answer": self.answer,
        }
        if self.options_json:
            payload["options"] = json.loads(self.options_json)
        return payload
