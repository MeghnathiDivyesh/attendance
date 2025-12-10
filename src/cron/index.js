const cron = require('node-cron');
const { autoPunchOutForgottenUsers } = require('../cron/attendance.cron');

cron.schedule(
  '0 0 * * *',
  async () => {
    console.log('Running Attendance Auto Punch-Out Cron...');
    await autoPunchOutForgottenUsers();
  },
  {
    timezone: 'Asia/Kolkata',
  },
);
