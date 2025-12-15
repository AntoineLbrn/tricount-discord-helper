import Table from "cli-table3";
import chalk from "chalk";
import type { appTricountUser } from "../appTricountUser.js";

export const displayBalancesTable = (users: appTricountUser[]): void => {
  // Trie les utilisateurs par totalReceived décroissant (4ème colonne)
  const sortedUsers = [...users].sort((a, b) => b.totalReceived - a.totalReceived);

  const table = new Table({
    head: ["User", "Balance", "Paie", "Consomme"],
    colAligns: ["left", "right", "right", "right"],
    style: { head: ["cyan"] }
  });

  for (const user of sortedUsers) {
    user.balance = user.totalPayment - user.totalReceived;
    const value = (user.balance/100).toFixed(2) + " €";
    const coloredBalance =
      user.balance > 0
        ? chalk.green(`+${value}`)
        : user.balance < 0
        ? chalk.red(`-${value.replace("-", "")}`)
        : chalk.gray(value);

    table.push([chalk.bold(user.display_name), coloredBalance, user.totalPayment, user.totalReceived]);
  }

  console.log(table.toString());
};
