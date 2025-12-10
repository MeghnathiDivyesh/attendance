const Response = require('../../utils/response');
const response = new Response.init();

const {
  catchBlock,
  monthWiseAutoHolidayCalculate,
  calculateMonthHolidaySummary,
  objectId,
} = require('../../utils/utils.helper');

const yearModel = require('../../models/years.model');
const monthModel = require('../../models/months.model');
const holidayModel = require('../../models/holidays.model');

const addItem = async (req, res) => {
  try {
    const { hoursPerDay, year, month, note } = req.body;

    const yearExists = await yearModel.findById(year);
    if (!yearExists) {
      return response.sendFail(res, 'Invalid year ID provided');
    }

    const existing = await monthModel.findOne({ year, month });
    if (existing) {
      return response.sendFail(res, `Month '${month}' already exists for this year`);
    }

    const summary = calculateMonthHolidaySummary({
      year: Number(yearExists.year),
      month,
      hoursPerDay: Number(hoursPerDay),
    });

    const data = await monthModel.create({
      year,
      month,
      hoursPerDay,
      totalWorkingDay: summary.totalWorkingDay.toString(),
      totalHoliday: summary.totalHolidays.toString(),
      totalWorkingHours: summary.totalWorkingHours.toString(),
      note,
    });

    await monthWiseAutoHolidayCalculate({
      yearDoc: yearExists,
      monthDoc: data,
    });

    return response.send(res, `Month '${month}' added successfully`, {
      data: data,
    });
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.addItem = addItem;

const getSingleItem = async (req, res) => {
  try {
    const { id } = req.params;
    const data = await monthModel.findById(id).populate('year', 'year');

    if (!data) {
      return response.sendFail(res, 'Month not found');
    }

    return response.send(res, 'Month fetched successfully', { data });
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.getSingleItem = getSingleItem;

const updateItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { year, month, hoursPerDay, note } = req.body;
    let existing;
    if (year) {
      const yearExists = await yearModel.findById(year);
      if (!yearExists) {
        return response.sendFail(res, 'Invalid year ID provided');
      }
    }
    if (month) {
      existing = await monthModel.findOne({
        month: month,
        year: objectId(year),
      });
      if (existing && existing._id.toString() !== id) {
        return response.sendFail(res, `Month '${month}' already exists for this year`);
      }
    }
    let existingMonth = await monthModel.findById(id);
    let updatedFields = { note, hoursPerDay };

    if (month || year || hoursPerDay) {
      const activeYear = await yearModel.findById(year || existingMonth.year);
      const activeMonth = month || existingMonth.month;

      const summary = calculateMonthHolidaySummary({
        year: Number(activeYear.year),
        month: activeMonth,
        hoursPerDay: Number(hoursPerDay),
      });

      updatedFields = {
        ...updatedFields,
        year: activeYear._id,
        month: activeMonth,
        totalWorkingDay: summary.totalWorkingDay.toString(),
        totalHoliday: summary.totalHolidays.toString(),
        totalWorkingHours: summary.totalWorkingHours.toString(),
      };
    }
    const data = await monthModel.findByIdAndUpdate(id, updatedFields, { new: true }).populate('year', 'year');
    if (!data) {
      return response.sendFail(res, 'Month not found');
    }

    return response.send(res, 'Month updated successfully', { data });
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.updateItem = updateItem;

const getAllItem = async (req, res) => {
  try {
    const { page = 1, pageRow = 10, search = '' } = req.query;
    const skip = (Number(page) - 1) * Number(pageRow);

    const query = {};
    if (search) {
      query.$or = [{ month: { $regex: search, $options: 'i' } }, { note: { $regex: search, $options: 'i' } }];
    }

    const data = await monthModel
      .find(query)
      .populate('year', 'year')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(pageRow));
    const total = await monthModel.countDocuments(query);

    return response.send(res, 'Months fetched successfully', {
      data,
      total,
      page: Number(page),
      pageRow: Number(pageRow),
      totalPages: Math.ceil(total / pageRow),
    });
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.getAllItem = getAllItem;

const deleteItem = async (req, res) => {
  try {
    const { id } = req.params;

    const data = await monthModel.findById(id);

    if (!data) {
      return response.sendFail(res, 'Month not found');
    }

    await holidayModel.deleteMany({ month: id });
    await monthModel.findByIdAndDelete(id);

    return response.send(res, `Month '${data.month}' and all related holidays deleted successfully`);
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.deleteItem = deleteItem;
