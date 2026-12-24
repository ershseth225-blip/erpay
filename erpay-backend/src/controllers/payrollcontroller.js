
import Payroll from "../models/Payroll.js";

// Get all payroll records
export const getPayrolls = async (req, res) => {
  try {
    const payrolls = await Payroll.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: payrolls.length,
      data: payrolls,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Create payroll record
export const createPayroll = async (req, res) => {
  try {
    const {
      employeeId,
      employeeName,
      department,
      month,
      basicSalary,
      allowances = 0,
      deductions = 0,
    } = req.body;

    if (
      !employeeId ||
      !employeeName ||
      !month ||
      basicSalary === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required payroll details",
      });
    }

    const basic = Number(basicSalary);
    const allowance = Number(allowances);
    const deduction = Number(deductions);

    if (
      !Number.isFinite(basic) ||
      !Number.isFinite(allowance) ||
      !Number.isFinite(deduction) ||
      basic < 0 ||
      allowance < 0 ||
      deduction < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Salary values must be valid non-negative numbers",
      });
    }

    const netSalary = basic + allowance - deduction;

    if (netSalary < 0) {
      return res.status(400).json({
        success: false,
        message: "Deductions cannot exceed total earnings",
      });
    }

    const payroll = await Payroll.create({
      employeeId,
      employeeName,
      department,
      month,
      basicSalary: basic,
      allowances: allowance,
      deductions: deduction,
      netSalary,
    });

    res.status(201).json({
      success: true,
      message: "Payroll created successfully",
      data: payroll,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message:
        error.code === 11000
          ? "Payroll already exists for this employee and month"
          : error.message,
    });
  }
};

// Update payment status
export const updatePayroll = async (req, res) => {
  try {
    const { paymentStatus } = req.body;

    if (!["Pending", "Paid"].includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status",
      });
    }

    const payroll = await Payroll.findByIdAndUpdate(
      req.params.id,
      {
        paymentStatus,
        paymentDate:
          paymentStatus === "Paid" ? new Date() : null,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!payroll) {
      return res.status(404).json({
        success: false,
        message: "Payroll record not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Payroll status updated successfully",
      data: payroll,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete payroll record
export const deletePayroll = async (req, res) => {
  try {
    const payroll = await Payroll.findByIdAndDelete(req.params.id);

    if (!payroll) {
      return res.status(404).json({
        success: false,
        message: "Payroll record not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Payroll record deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
