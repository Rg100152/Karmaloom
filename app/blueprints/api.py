from flask import Blueprint, request, jsonify
from app.services.task_service import (
    list_tasks, create_task, update_task, delete_task,
)

api_bp = Blueprint("api", __name__)


@api_bp.route("/tasks", methods=["GET"])
def get_tasks():
    return jsonify(list_tasks()), 200


@api_bp.route("/tasks", methods=["POST"])
def post_task():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON"}), 400
    try:
        task = create_task(data)
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    return jsonify(task), 201


@api_bp.route("/tasks/<int:task_id>", methods=["PATCH"])
def patch_task(task_id):
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not data:
        return jsonify({"error": "Invalid or empty payload"}), 400
    try:
        task = update_task(task_id, data)
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    if task is None:
        return jsonify({"error": "Task not found"}), 404
    return jsonify(task), 200


@api_bp.route("/tasks/<int:task_id>", methods=["DELETE"])
def del_task(task_id):
    ok = delete_task(task_id)
    if not ok:
        return jsonify({"error": "Task not found"}), 404
    return "", 204
