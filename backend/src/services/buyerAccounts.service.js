const { listBuyerAccounts, createBuyerAccount, deleteBuyerAccount } = require("../models/buyerAccount.model");

async function getAll() {
  return listBuyerAccounts();
}

async function create(name) {
  return createBuyerAccount(name.trim());
}

async function remove(id) {
  return deleteBuyerAccount(id);
}

module.exports = { getAll, create, remove };
