import Plan from "../models/plan.model.js";

// Get all plans
export const getAllPlans = async (req, res) => {
  try {
    const plans = await Plan.find().sort({ price: 1 });
    res.json(plans);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Add new plan
export const addPlan = async (req, res) => {
  try {
    const { name, price, duration, features, isActive } = req.body;

    if (!name || !price || !duration) {
      return res.status(400).json({ message: 'Name, price, and duration are required' });
    }

    const newPlan = new Plan({ name, price, duration, features, isActive });
    await newPlan.save();

    res.status(201).json({ message: 'Plan added successfully', plan: newPlan });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update plan
export const updatePlan = async (req, res) => {
  try {
    const { name, price, duration, features, isActive } = req.body;
    
    const updatedPlan = await Plan.findByIdAndUpdate(
      req.params.id,
      { name, price, duration, features, isActive },
      { new: true, runValidators: true }
    );

    if (!updatedPlan) return res.status(404).json({ message: 'Plan not found' });

    res.json({ message: 'Plan updated successfully', plan: updatedPlan });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete plan
export const deletePlan = async (req, res) => {
  try {
    const deletedPlan = await Plan.findByIdAndDelete(req.params.id);
    if (!deletedPlan) return res.status(404).json({ message: 'Plan not found' });
    res.json({ message: 'Plan deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};