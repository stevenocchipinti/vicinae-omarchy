import {
  List,
  ActionPanel,
  Action,
  showToast,
  Toast,
  closeMainWindow,
} from "@vicinae/api"
import { readdir } from "fs"
import { homedir } from "os"
import { exec } from "child_process"
import { useEffect, useMemo, useState } from "react"

const omarchyBin = `${homedir()}/.local/share/omarchy/bin`

const execute = (cmd: string) => {
  exec(cmd, err => {
    if (err) {
      showToast({
        style: Toast.Style.Failure,
        title: "Failed to execute command",
        message: err.message,
      })
    } else {
      showToast({
        style: Toast.Style.Success,
        title: "Command executed successfully",
      })
      closeMainWindow()
    }
  })
}

const fuzzyMatch = (query: string, text: string) => {
  const regex = RegExp(query.split("").join(".*"))
  return regex.test(text)
}

export default function SimpleList() {
  const [executables, setExecutables] = useState<string[]>([])

  useMemo(() => {
    readdir(omarchyBin, (err, files) => {
      if (err) {
        showToast({
          style: Toast.Style.Failure,
          title: "Failed to read omarchy bin directory",
          message: err.message,
        })
        return
      }
      setExecutables(files)
    })
  }, [omarchyBin])

  const [searchText, setSearchText] = useState("")
  const [filteredList, setFilteredList] = useState(executables)

  useEffect(() => {
    setFilteredList(
      searchText === ""
        ? executables
        : executables.filter(item => fuzzyMatch(searchText, item))
    )
  }, [searchText, executables])

  return (
    <List
      filtering={false}
      onSearchTextChange={setSearchText}
      searchBarPlaceholder="Search fruits..."
    >
      <List.Section>
        {filteredList.length === 0 && (
          <List.EmptyView title="No executables found in omarchy bin directory." />
        )}
        {filteredList.map(executable => (
          <List.Item
            key={executable}
            title={executable}
            actions={
              <ActionPanel>
                <Action title="Execute" onAction={() => execute(executable)} />
                <Action.CopyToClipboard
                  title="Copy executable name"
                  content={executable}
                />
              </ActionPanel>
            }
          />
        ))}
      </List.Section>
    </List>
  )
}
