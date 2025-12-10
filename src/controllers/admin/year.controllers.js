const Response = require('../../utils/response');
const response = new Response.init();

const { catchBlock } = require('../../utils/utils.helper');

const yearModel = require('../../models/years.model');
const monthModel = require('../../models/months.model');

const addItem = async (req, res) => {
  try {
    const { year } = req.body;

    const existing = await yearModel.findOne({ year });
    if (existing) {
      return response.sendFail(res, `Year ${year} already exists`);
    }

    const data = await yearModel.create({ year });

    return response.send(res, `Year ${year} added successfully`, { data });
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.addItem = addItem;

const getSingleItem = async (req, res) => {
  try {
    const { id } = req.params;

    const data = await yearModel.findById(id);
    if (!data) {
      return response.sendFail(res, 'Year not found');
    }

    return response.send(res, 'Year fetched successfully', { data });
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.getSingleItem = getSingleItem;

const updateItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { year } = req.body;

    const existing = await yearModel.findOne({ year });
    if (existing && existing._id.toString() !== id) {
      return response.sendFail(res, `Year ${year} already exists`);
    }

    const data = await yearModel.findByIdAndUpdate(id, { year }, { new: true });
    if (!data) {
      return response.sendFail(res, 'Year not found');
    }

    return response.send(res, `Year updated successfully`, { data });
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.updateItem = updateItem;

const getAllItem = async (req, res) => {
  try {
    const { page, pageRow, search } = req.query;
    const skip = (Number(page) - 1) * Number(pageRow);

    const query = {};
    if (search) {
      query.$or = [{ year: { $regex: search, $options: 'i' } }];
    }

    const data = await yearModel.find(query).sort({ year: 1 }).skip(skip).limit(Number(pageRow));
    const total = await yearModel.countDocuments(query);

    return response.send(res, 'Years fetched successfully', {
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

    const year = await yearModel.findById(id);
    if (!year) {
      return response.sendFail(res, 'Year not found');
    }

    const monthCount = await monthModel.countDocuments({ year: id });
    if (monthCount > 0) {
      return response.sendFail(
        res,
        `Cannot delete year '${year.year}' because ${monthCount} month(s) are linked to it. Please delete those months first.`,
      );
    }

    await yearModel.findByIdAndDelete(id);

    return response.send(res, `Year '${year.year}' deleted successfully`);
  } catch (error) {
    return catchBlock(res, error);
  }
};
module.exports.deleteItem = deleteItem;
