const { totalWorkingHours, sendMail } = require('../utils/utils.helper');

const userModel = require('../models/users.model');
const attendanceModel = require('../models/daily.attendance.model');

const autoPunchOutForgottenUsers = async () => {
  try {
    const today = new Date().toISOString().split('T')[0];

    // Find all users who have punchIn but no punchOut today
    let attendance = await attendanceModel.find({
      workDate: today,
      'punchRecords.punchOut': null,
    });

    for (let record of attendance) {
      record.punchRecords.forEach((r) => {
        if (!r.punchOut) {
          r.punchOut = new Date();
        }
      });

      record.totalWorkingHours = totalWorkingHours(record.punchRecords);
      await record.save();
      console.log(`Auto punch-out done for user: ${record.userId}`);

      const user = await userModel.findById(record.userId).select('email firstName lastName');
      if (user) {
        sendMail(user.email, 'Automatic Punch-Out Notification', 'autoPunchOut', {
          name: `${user.firstName} ${user.lastName}`,
          punchOutTime: new Date().toLocaleTimeString('en-IN', { hour12: false }),
        });
        console.log(`Punch-out email sent to: ${user.email}`);
      }
    }

    console.log('Attendance Cron Completed Successfully');
    return true;
  } catch (error) {
    console.error('Error Attendance Cron :', error.message);
    return false;
  }
};
module.exports.autoPunchOutForgottenUsers = autoPunchOutForgottenUsers;
