from __future__ import annotations

from flask import Blueprint, jsonify
from sqlalchemy import func

from ..extensions import db
from ..models import CatalogBike, FeaturedBike, Quiz


api_bp = Blueprint("api", __name__)


AGGREGATE_COLUMNS = {
    "brand": CatalogBike.brand,
    "year": CatalogBike.model_year,
    "category": CatalogBike.category,
}


@api_bp.get("/health")
def healthcheck():
    return jsonify({"status": "ok"})


@api_bp.get("/featured-bikes")
def get_featured_bikes():
    items = FeaturedBike.query.order_by(FeaturedBike.display_order.asc()).all()
    return jsonify([item.to_dict() for item in items])


@api_bp.get("/featured-bikes/<int:bike_id>")
def get_featured_bike(bike_id: int):
    bike = FeaturedBike.query.get_or_404(bike_id)
    return jsonify(bike.to_dict())


@api_bp.get("/catalog-bikes")
def get_catalog_bikes():
    items = CatalogBike.query.order_by(CatalogBike.id.asc()).all()
    return jsonify([item.to_dict() for item in items])


@api_bp.get("/aggregates/<string:group_key>")
def get_aggregates(group_key: str):
    column = AGGREGATE_COLUMNS.get(group_key)
    if column is None:
        return jsonify({"error": "Unknown aggregate group"}), 404

    rows = (
        db.session.query(
            column.label("group_value"),
            func.min(CatalogBike.price).label("min_price"),
            func.max(CatalogBike.price).label("max_price"),
            func.avg(CatalogBike.price).label("avg_price"),
        )
        .group_by(column)
        .order_by(column.asc())
        .all()
    )

    payload = [
        {
            "id": index + 1,
            "group": row.group_value,
            "minPrice": round(float(row.min_price), 2),
            "maxPrice": round(float(row.max_price), 2),
            "avgPrice": round(float(row.avg_price), 2),
        }
        for index, row in enumerate(rows)
    ]
    return jsonify(payload)


@api_bp.get("/quizzes")
def get_quizzes():
    quizzes = Quiz.query.order_by(Quiz.id.asc()).all()
    return jsonify([quiz.to_dict() for quiz in quizzes])
