from __future__ import annotations

import json
import sqlite3
from pathlib import Path


BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
SEED_DIR = BASE_DIR / "seed_data"
DB_PATH = DATA_DIR / "bikes_shop.db"


def load_json(name: str):
    return json.loads((SEED_DIR / name).read_text(encoding="utf-8"))


def seed_database() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    featured_bikes = load_json("featured_bikes.json")
    catalog_bikes = load_json("catalog_bikes.json")
    quizzes = load_json("quizzes.json")

    connection = sqlite3.connect(DB_PATH)
    connection.execute("PRAGMA foreign_keys = ON;")

    connection.executescript(
        """
        CREATE TABLE IF NOT EXISTS featured_bikes (
            id INTEGER PRIMARY KEY,
            title TEXT NOT NULL,
            image_path TEXT NOT NULL,
            description_json TEXT NOT NULL,
            display_order INTEGER NOT NULL
        );

        CREATE TABLE IF NOT EXISTS catalog_bikes (
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            brand TEXT NOT NULL,
            category TEXT NOT NULL,
            model_year INTEGER NOT NULL,
            price REAL NOT NULL
        );

        CREATE TABLE IF NOT EXISTS quizzes (
            id INTEGER PRIMARY KEY,
            quiz_type TEXT NOT NULL,
            title TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS quiz_tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            quiz_id INTEGER NOT NULL,
            position INTEGER NOT NULL,
            question TEXT NOT NULL,
            answer TEXT NOT NULL,
            options_json TEXT,
            FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
        );

        DELETE FROM quiz_tasks;
        DELETE FROM quizzes;
        DELETE FROM catalog_bikes;
        DELETE FROM featured_bikes;
        """
    )

    connection.executemany(
        """
        INSERT INTO featured_bikes (id, title, image_path, description_json, display_order)
        VALUES (?, ?, ?, ?, ?)
        """,
        [
            (
                bike["id"],
                bike["title"],
                bike["image"],
                json.dumps(bike["description"], ensure_ascii=False),
                bike["display_order"],
            )
            for bike in featured_bikes
        ],
    )

    connection.executemany(
        """
        INSERT INTO catalog_bikes (id, name, brand, category, model_year, price)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        [
            (
                bike["id"],
                bike["Название"],
                bike["Бренд"],
                bike["Категория"],
                bike["Год"],
                bike["Цена"],
            )
            for bike in catalog_bikes
        ],
    )

    connection.executemany(
        """
        INSERT INTO quizzes (id, quiz_type, title)
        VALUES (?, ?, ?)
        """,
        [(quiz["id"], quiz["type"], quiz["title"]) for quiz in quizzes],
    )

    task_rows = []
    for quiz in quizzes:
        for position, task in enumerate(quiz["tasks"], start=1):
            task_rows.append(
                (
                    quiz["id"],
                    position,
                    task["question"],
                    task["answer"],
                    json.dumps(task.get("options"), ensure_ascii=False)
                    if task.get("options")
                    else None,
                )
            )

    connection.executemany(
        """
        INSERT INTO quiz_tasks (quiz_id, position, question, answer, options_json)
        VALUES (?, ?, ?, ?, ?)
        """,
        task_rows,
    )

    connection.commit()
    connection.close()

    print(
        f"Seed complete: {len(featured_bikes)} featured bikes, "
        f"{len(catalog_bikes)} catalog bikes, {len(quizzes)} quizzes."
    )


if __name__ == "__main__":
    seed_database()
