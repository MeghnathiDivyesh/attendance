const Response = require('../../utils/response');
const response = new Response.init();

const { catchBlock, objectId } = require('../../utils/utils.helper');

const yearModel = require('../../models/years.model');
const monthModel = require('../../models/months.model');
const holidayModel = require('../../models/holidays.model');

const getYear = async (req, res) => {
  try {
    const { page, pageRow, search } = req.query;
    const skip = (Number(page) - 1) * Number(pageRow);

    const query = {};
    if (search) {
      query.year = { $regex: search, $options: 'i' };
    }

    const year = await yearModel.find(query).skip(skip).sort({ _id: -1 }).limit(pageRow);
    const totalYear = await yearModel.countDocuments(query);

    const formattedYears = year.map((y) => ({
      value: y._id,
      label: y.year,
    }));

    return response.send(res, 'Years fetched successfully', {
      currentPage: Number(page),
      total: totalYear,
      totalPages: Math.ceil(totalYear / Number(pageRow)),
      pageSize: Number(pageRow),
      year: formattedYears,
    });
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.getYear = getYear;

const getMonth = async (req, res) => {
  try {
    const { page = 1, pageRow = 10, search, year } = req.query;
    const skip = (Number(page) - 1) * Number(pageRow);

    if (!year) {
      return response.sendFail(res, 'Year ID is required');
    }

    const query = { year: objectId(year) };
    if (search) {
      query.month = { $regex: search, $options: 'i' };
    }

    const months = await monthModel.find(query).skip(skip).sort({ _id: -1 }).limit(Number(pageRow));
    const totalMonth = await monthModel.countDocuments(query);

    const formattedMonths = months.map((m) => ({
      value: m._id,
      label: m.month,
    }));

    return response.send(res, 'Months fetched successfully', {
      currentPage: Number(page),
      total: totalMonth,
      totalPages: Math.ceil(totalMonth / Number(pageRow)),
      pageSize: Number(pageRow),
      months: formattedMonths,
    });
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.getMonth = getMonth;

const addItem = async (req, res) => {
  try {
    const { year, month, title, date, description, type } = req.body;

    const checkedYear = await yearModel.findById(year);
    if (!checkedYear) {
      return response.sendFail(res, `Year  not found`);
    }

    const checkedMonth = await monthModel.findById(month);
    if (!checkedMonth) {
      return response.sendFail(res, `month not found for year '${checkedYear.year}'`);
    }

    const existingHoliday = await holidayModel.findOne({
      year,
      month,
      date: new Date(date),
    });

    if (existingHoliday) {
      return response.sendFail(res, `Holiday already exists on ${date}`);
    }

    const data = {
      title,
      description,
      type,
      date: new Date(date),
      year: year,
      month: month,
    };

    const holiDay = await holidayModel.create(data);

    const totalHoliday = Number(checkedMonth.totalHoliday || 0) + 1;
    const totalWorkingDay = Math.max(Number(checkedMonth.totalWorkingDay || 0) - 1, 0);

    const hoursPerDay = Number(checkedMonth.hoursPerDay || 8);
    const totalWorkingHours = totalWorkingDay * hoursPerDay;

    checkedMonth.totalHoliday = totalHoliday.toString();
    checkedMonth.totalWorkingDay = totalWorkingDay.toString();
    checkedMonth.totalWorkingHours = totalWorkingHours.toString();

    await checkedMonth.save();

    return response.send(res, 'Holiday added successfully', { holiDay: holiDay });
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.addItem = addItem;

const getAll = async (req, res) => {
  try {
    const { page = 1, pageRow = 10, search, year, month } = req.query;
    const skip = (Number(page) - 1) * Number(pageRow);

    const query = {
      year: objectId(year),
      month: objectId(month),
    };
    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    const holidays = await holidayModel
      .find(query)
      .populate('year', 'year')
      .populate('month', 'month')
      .skip(skip)
      .limit(Number(pageRow))
      .sort({ date: 1 });

    const total = await holidayModel.countDocuments(query);

    return response.send(res, 'Holidays fetched successfully', {
      currentPage: Number(page),
      total,
      totalPages: Math.ceil(total / Number(pageRow)),
      pageSize: Number(pageRow),
      holidays,
    });
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.getAll = getAll;

const getById = async (req, res) => {
  try {
    const { id } = req.params;

    const holiday = await holidayModel.findById(id).populate('year', 'year').populate('month', 'month');
    if (!holiday) return response.sendFail(res, 'Holiday not found');

    return response.send(res, 'Holiday fetched successfully', { holiday });
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.getById = getById;

const updateItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, type, date } = req.body;

    const holiday = await holidayModel.findById(id);

    if (!holiday) return response.sendFail(res, 'Holiday not found');

    const duplicate = await holidayModel.findOne({
      year: holiday.year,
      month: holiday.month,
      date: new Date(date),
      _id: { $ne: id },
    });

    if (duplicate) {
      return response.sendFail(res, `Holiday already exists on ${date}`);
    }

    holiday.title = title || holiday.title;
    holiday.description = description || holiday.description;
    holiday.type = type || holiday.type;
    holiday.date = date ? new Date(date) : holiday.date;
    await holiday.save();

    return response.send(res, 'Holiday updated successfully', { holiday });
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.updateItem = updateItem;

const deleteItem = async (req, res) => {
  try {
    const { id } = req.params;

    const holiday = await holidayModel.findById(id);
    if (!holiday) return response.sendFail(res, 'Holiday not found');

    const month = await monthModel.findById(holiday.month);
    if (month) {
      month.totalHoliday = Math.max(Number(month.totalHoliday || 0) - 1, 0).toString();
      month.totalWorkingDay = (Number(month.totalWorkingDay || 0) + 1).toString();
      const hoursPerDay = Number(month.hoursPerDay || 8);
      month.totalWorkingHours = (Number(month.totalWorkingDay) * hoursPerDay).toString();
      await month.save();
    }

    await holidayModel.findByIdAndDelete(id);

    return response.send(res, 'Holiday deleted successfully');
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.deleteItem = deleteItem;
