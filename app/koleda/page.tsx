"use client";
import {
  Box,
  Button,
  Fade,
  Flex,
  FormControl,
  FormLabel,
  Switch,
  useToast,
} from "@chakra-ui/react";
import { useState, useRef, useEffect } from "react";
import NewPathAdder from "./components/EntryAdder";
import ScheduleEntry from "./components/ScheduleEntry";
import paths, { Path } from "./paths";
import { saveAs } from "file-saver";
import { exportSchedule, importSchedule } from "./tools/exportImport";
import "./App.css";
import PdfRender from "./components/PdfRender";
import MinistrantList from "./components/MinistrantList";

const MINISTRANTS_KEY = "koleda-ministrants";
const SHOW_MINISTRANTS_KEY = "koleda-show-ministrants";

export interface ScheduleEntry {
  date: Date;
  path: Path;
  reversed: boolean;
  ministrants: string[];
}

function App() {
  const toast = useToast();
  const [schedule, setSchedule] = useState<ScheduleEntry[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [ministrants, setMinistrants] = useState<string[]>([]);
  const [showMinistrants, setShowMinistrants] = useState(true);
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  // localStorage is only available on the client, so read it after mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(MINISTRANTS_KEY);
      if (stored) setMinistrants(JSON.parse(stored));
      const show = localStorage.getItem(SHOW_MINISTRANTS_KEY);
      if (show !== null) setShowMinistrants(show === "true");
    } catch {
      // ignore corrupted storage
    }
    setSettingsLoaded(true);
  }, []);

  useEffect(() => {
    if (!settingsLoaded) return;
    localStorage.setItem(MINISTRANTS_KEY, JSON.stringify(ministrants));
    localStorage.setItem(SHOW_MINISTRANTS_KEY, String(showMinistrants));
  }, [ministrants, showMinistrants, settingsLoaded]);

  const loadSchedule = (data: string) => {
    const imported = importSchedule(data, setSchedule);
    // make sure everyone assigned in the imported file is available for autocomplete
    const names = imported.flatMap((entry) => entry.ministrants);
    setMinistrants((current) => {
      const missing = Array.from(new Set(names)).filter(
        (name) => !current.includes(name),
      );
      if (missing.length === 0) return current;
      return [...current, ...missing].sort((a, b) => a.localeCompare(b, "pl"));
    });
  };

  const assignmentCounts = schedule.reduce<Record<string, number>>(
    (counts, entry) => {
      entry.ministrants.forEach((name) => {
        counts[name] = (counts[name] ?? 0) + 1;
      });
      return counts;
    },
    {},
  );

  const addEntryToSchedule = (scheduleEntry: ScheduleEntry) => {
    setSchedule([...schedule, scheduleEntry]);
  };

  const getAvailablePaths = () => {
    const alreadyPicked = schedule.map((scheduleEntry) => scheduleEntry.path);
    return paths.filter((path) => !alreadyPicked.includes(path));
  };

  const handlePathChange = (source: ScheduleEntry, path: Path | null) => {
    if (path === null) return;
    const newEntry = { ...source, path };
    setSchedule(
      schedule.map((scheduleEntry) =>
        scheduleEntry === source ? newEntry : scheduleEntry
      )
    );
  };

  const handleDateChange = (source: ScheduleEntry, date: Date) => {
    const newEntry = { ...source, date };
    setSchedule(
      schedule.map((scheduleEntry) =>
        scheduleEntry === source ? newEntry : scheduleEntry
      )
    );
  };

  const handleDirectionChange = (source: ScheduleEntry) => {
    const newEntry = { ...source, reversed: !source.reversed };
    setSchedule(
      schedule.map((scheduleEntry) =>
        scheduleEntry === source ? newEntry : scheduleEntry
      )
    );
  };

  const handleMinistrantsChange = (
    source: ScheduleEntry,
    ministrants: string[],
  ) => {
    const newEntry = { ...source, ministrants };
    setSchedule(
      schedule.map((scheduleEntry) =>
        scheduleEntry === source ? newEntry : scheduleEntry
      )
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const promise = new Promise((resolve, reject) => {
      const file = e.target.files?.[0];

      if (!file) {
        reject(new Error("No file selected"));
        return;
      }

      const reader = new FileReader();

      reader.onload = (event) => {
        try {
          const data = event.target?.result;

          if (typeof data === "string") {
            loadSchedule(data);
            resolve("Schedule imported");
          } else {
            reject(new Error("Invalid data type"));
          }
        } catch (error) {
          reject(error);
        }
      };

      reader.onerror = () => {
        reject(new Error("File read error"));
      };

      reader.readAsText(file);
    });

    toast.promise(promise, {
      success: {
        title: "Udało się",
        description: "Dane zostały załadowane z pliku JSON",
      },
      error: {
        title: "Błąd",
        description: "Nie udało się załadować danych z pliku",
      },
      loading: { title: "Ładowanie danych!" },
    });
  };

  const handleDelete = (source: ScheduleEntry) => {
    setSchedule(schedule.filter((element) => element !== source));
  };

  useEffect(() => {
    if (schedule.length > 0) {
      const data = exportSchedule(schedule);
      localStorage.setItem("koleda-schedule", data);
    }
  }, [schedule]);

  return (
    <>
      <Box id="program">
        <Flex margin={10} gap={2} direction="column">
          <Flex gap={2}>
            <Button
              onClick={() => {
                const schedule = localStorage.getItem("koleda-schedule");
                if (schedule) {
                  loadSchedule(schedule);
                  return toast({
                    title: "Udało się",
                    description: "Załadowano ostatnią wersję",
                    status: "success",
                    isClosable: true,
                  });
                }
                toast({
                  title: "Błąd",
                  description: "Nie istnieje poprzednia wersja",
                  status: "error",
                  isClosable: true,
                });
              }}
            >
              Ładuj ostatnią wersję
            </Button>
            <Button
              onClick={() => {
                const blob = new Blob([exportSchedule(schedule)], {
                  type: "application/json",
                });
                saveAs(blob, "koleda.json");
              }}
            >
              Zapisz w JSONie
            </Button>
            <Button
              onClick={() => {
                if (fileInputRef.current) {
                  fileInputRef.current.click();
                }
              }}
            >
              Ładuj z JSONa
            </Button>
            <Button
              colorScheme="red"
              onClick={() => {
                setSchedule([]);
              }}
            >
              Wyczyść
            </Button>
            <Button
              colorScheme="green"
              onClick={() => {
                window.print();
              }}
            >
              Drukuj
            </Button>
            <input
              key={schedule.length}
              type="file"
              accept=".json"
              ref={fileInputRef}
              style={{ display: "none" }}
              onChange={handleFileChange}
            />
            <FormControl display="flex" alignItems="center" width="auto">
              <Switch
                id="show-ministrants"
                isChecked={showMinistrants}
                onChange={() => setShowMinistrants(!showMinistrants)}
              />
              <FormLabel
                htmlFor="show-ministrants"
                marginBottom={0}
                marginLeft={2}
              >
                Pokaż ministrantów na wydruku
              </FormLabel>
            </FormControl>
          </Flex>
          <MinistrantList
            ministrants={ministrants}
            assignmentCounts={assignmentCounts}
            onChange={setMinistrants}
          />
          {schedule.map((scheduleEntry, index) => (
            <ScheduleEntry
              key={index}
              availablePaths={getAvailablePaths()}
              scheduleEntry={scheduleEntry}
              onPathChange={handlePathChange}
              onDateChange={handleDateChange}
              onDelete={handleDelete}
              onDirectionChange={handleDirectionChange}
              ministrants={ministrants}
              onMinistrantsChange={handleMinistrantsChange}
            />
          ))}
          <NewPathAdder
            key={schedule.length}
            lastAddedDate={schedule[schedule.length - 1]?.date}
            availablePaths={getAvailablePaths()}
            onAdd={addEntryToSchedule}
            ministrants={ministrants}
          />
        </Flex>
      </Box>
      <Fade in>
        <PdfRender schedule={schedule} showMinistrants={showMinistrants} />
      </Fade>
    </>
  );
}

export default App;
