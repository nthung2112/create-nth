import { cancel, confirm, isCancel, note, select, spinner } from "@clack/prompts";
import chalk from "chalk";
import { configExists, loadConfig, saveConfig } from "./fsHelpers";

export interface UserInputs {
  projectName: string;
  language: "ts" | "js";
  quickSetup: boolean;
  cssFramework: "tailwind" | "bootstrap" | "none";
  installReactIcons: boolean;
  installRouter: boolean;
  installAxios: boolean;
  stateManagement: "none" | "redux" | "zustand";
  gitInit: boolean;
}

export function onCancel(): never {
  console.log("\nOperation cancelled by user.");
  process.exit(1);
}

export async function getUserInputs(projectName: string): Promise<UserInputs> {
  let oldConfig: Partial<UserInputs> = {};
  let useOldConfig = false;

  if (await configExists()) {
    oldConfig = await loadConfig();
    oldConfig.projectName = projectName;

    const lang = oldConfig.language === "ts" ? "TypeScript" : "JavaScript";
    const quickSetup = "React + Tailwind CSS + React Icons + React Router + Axios";

    const cssFramework =
      oldConfig.cssFramework === "none"
        ? "No CSS Framework"
        : oldConfig.cssFramework
        ? oldConfig.cssFramework.charAt(0).toUpperCase() + oldConfig.cssFramework.slice(1)
        : "N/A";
    const stateManagement =
      oldConfig.stateManagement === "redux"
        ? "Redux Toolkit"
        : oldConfig.stateManagement === "zustand"
        ? "Zustand"
        : "None";

    note(
      `Previous setup found with the following configuration:

• ${chalk.bold("Language:")} ${chalk.green(lang || "N/A")}
• ${chalk.bold("Quick Setup:")} ${oldConfig.quickSetup ? chalk.green(quickSetup) : chalk.red("No")}
• ${chalk.bold("CSS Framework:")} ${chalk.yellow(cssFramework || "N/A")}
• ${chalk.bold("State Management:")} ${chalk.magenta(stateManagement || "None")}
`,
      "Previous Configuration"
    );

    const useExisting = await select({
      message: "How would you like to proceed?",
      options: [
        { value: true, label: "Continue with previous setup" },
        { value: false, label: "Start fresh (new setup)" },
      ],
      initialValue: true,
    });

    if (isCancel(useExisting)) {
      cancel("Operation cancelled.");
      process.exit(1);
    }

    useOldConfig = useExisting as boolean;
    const previousSpin = spinner();
    if (useOldConfig) {
      previousSpin.start("Loading previous setup...");
      previousSpin.stop(chalk.green("Previous setup loaded."));
      return { ...oldConfig, projectName } as UserInputs;
    }
  }

  const defaults: Partial<UserInputs> = { ...oldConfig, projectName };

  const language = await select({
    message: "Which language do you want to use?",
    options: [
      { label: "TypeScript", value: "ts" },
      { label: "JavaScript", value: "js" },
    ],
    initialValue: defaults.language === "js" ? "js" : "ts",
  });
  if (isCancel(language)) onCancel();

  const quickSetup = await confirm({
    message: "Quick Setup? (React + Tailwind CSS + React Icons + React Router + Axios)",
    initialValue: defaults.quickSetup ?? true,
  });
  if (isCancel(quickSetup)) onCancel();

  let cssFramework: "tailwind" | "bootstrap" | "none" = "tailwind";
  let installReactIcons = true;
  let installRouter = true;
  let installAxios = true;
  let stateManagement: "none" | "redux" | "zustand" = "none";
  let gitInit = false;

  if (!quickSetup) {
    const cssFrameworkResult = await select({
      message: "Which CSS framework do you want to use?",
      options: [
        { label: "Tailwind CSS", value: "tailwind" },
        { label: "Bootstrap", value: "bootstrap" },
        { label: "None", value: "none" },
      ],
      initialValue: defaults.cssFramework || "tailwind",
    });
    if (isCancel(cssFrameworkResult)) onCancel();
    cssFramework = cssFrameworkResult as "tailwind" | "bootstrap" | "none";

    const reactIconsResult = await confirm({
      message: "Would you like to install react-icons?",
      initialValue: defaults.installReactIcons ?? true,
    });
    if (isCancel(reactIconsResult)) onCancel();
    installReactIcons = reactIconsResult as boolean;

    const routerResult = await confirm({
      message: "Would you like to install react-router?",
      initialValue: defaults.installRouter ?? true,
    });
    if (isCancel(routerResult)) onCancel();
    installRouter = routerResult as boolean;

    const stateManagementResult = await select({
      message: "Which state management library do you want to use?",
      options: [
        { label: "None", value: "none" },
        { label: "Redux Toolkit", value: "redux" },
        { label: "Zustand", value: "zustand" },
      ],
      initialValue: defaults.stateManagement || "none",
    });
    if (isCancel(stateManagementResult)) onCancel();
    stateManagement = stateManagementResult as "none" | "redux" | "zustand";

    const axiosResult = await confirm({
      message: "Would you like to install axios?",
      initialValue: defaults.installAxios ?? true,
    });
    if (isCancel(axiosResult)) onCancel();
    installAxios = axiosResult as boolean;

    const gitInitResult = await confirm({
      message: "Would you like to initialize a git repository?",
      initialValue: defaults.gitInit ?? false,
    });
    if (isCancel(gitInitResult)) onCancel();
    gitInit = gitInitResult as boolean;
  }

  const responses: UserInputs = {
    projectName,
    language: language as "ts" | "js",
    quickSetup: quickSetup as boolean,
    cssFramework,
    installReactIcons,
    installRouter,
    installAxios,
    stateManagement,
    gitInit,
  };

  if (quickSetup) {
    Object.assign(responses, {
      cssFramework: "tailwind",
      installReactIcons: true,
      installRouter: true,
      installAxios: true,
    });
  }

  await saveConfig(responses);

  note("Configuration saved for next time.", "Saved");
  return responses;
}
