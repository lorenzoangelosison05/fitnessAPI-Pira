const Workout = require("../models/Workout");

module.exports.addWorkout = async (req, res) => {
  try {
    const { name, duration } = req.body;

    if (!name || typeof name !== "string") {
      return res.status(400).send({ error: "Workout name is required" });
    }

    if (duration === undefined || duration === null || isNaN(Number(duration))) {
      return res.status(400).send({ error: "Duration must be a number" });
    }

    const newWorkout = new Workout({
      userId: req.user.id,
      name: name.trim(),
      duration: Number(duration)
    });

    const savedWorkout = await newWorkout.save();
    return res.status(201).send(savedWorkout);
  } catch (err) {
    console.error("Error adding workout:", err);
    return res.status(500).send({ error: "Failed to add workout" });
  }
};

module.exports.getMyWorkouts = async (req, res) => {
  try {
    const workouts = await Workout.find({ userId: req.user.id }).sort({ dateAdded: -1 });
    return res.status(200).send({ workouts });
  } catch (err) {
    console.error("Error fetching workouts:", err);
    return res.status(500).send({ error: "Failed to fetch workouts" });
  }
};

module.exports.updateWorkout = async (req, res) => {
  try {
    const { name, duration } = req.body;

    const updates = {};
    if (name !== undefined) updates.name = String(name).trim();
    if (duration !== undefined) {
      if (isNaN(Number(duration))) {
        return res.status(400).send({ error: "Duration must be a number" });
      }
      updates.duration = Number(duration);
    }

    const updatedWorkout = await Workout.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      updates,
      { new: true }
    );

    if (!updatedWorkout) {
      return res.status(404).send({ error: "Workout not found" });
    }

    return res.status(200).send({ message: "Workout updated successfully", updatedWorkout });
  } catch (err) {
    console.error("Error updating workout:", err);
    return res.status(500).send({ error: "Failed to update workout" });
  }
};

module.exports.deleteWorkout = async (req, res) => {
  try {
    const result = await Workout.deleteOne({ _id: req.params.id, userId: req.user.id });

    if (result.deletedCount < 1) {
      return res.status(404).send({ error: "Workout not found" });
    }

    return res.status(200).send({ message: "Workout deleted successfully" });
  } catch (err) {
    console.error("Error deleting workout:", err);
    return res.status(500).send({ error: "Failed to delete workout" });
  }
};

module.exports.completeWorkoutStatus = async (req, res) => {
  try {
    const updatedWorkout = await Workout.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { status: "complete" },
      { new: true }
    );

    if (!updatedWorkout) {
      return res.status(404).send({ error: "Workout not found" });
    }

    return res.status(200).send({ message: "Workout marked as complete", updatedWorkout });
  } catch (err) {
    console.error("Error completing workout:", err);
    return res.status(500).send({ error: "Failed to update workout status" });
  }
};
