const isValidId = (value) => {
    return (
        ["string", "number"].includes(typeof value) &&
        /^\d+$/.test(String(value)) &&
        Number(value) >= 1 &&
        Number(value) <= 2147483647
    );
};

module.exports = { isValidId };