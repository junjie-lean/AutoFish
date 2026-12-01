const isWindows = process.platform === "win32";
const keysender = isWindows ? require("keysender") : null;

const getAllWindows = keysender
  ? keysender.getAllWindows
  : () => {
      throw new Error("keysender is only available on Windows.");
    };

const Hardware = keysender ? keysender.Hardware : null;

const findGameWindows = ({ names, classNames }) => {

  const wins = getAllWindows().filter(
    ({ title, className }) =>
      names.some(name => new RegExp(`${name}`).test(title)) && classNames.includes(className)
  );

  if (wins.length > 0) {
    return wins.map((win) => new Hardware(win.handle));
  }
};

module.exports = {
  findGameWindows,
  getAllWindows
};
