import { MantineProvider, ColorSchemeScript } from '@mantine/core'
import '@mantine/core/styles.css'

function App() {
  return (
    <>
      <ColorSchemeScript defaultColorScheme="auto" />
      <MantineProvider defaultColorScheme="auto">
        <div className="App">
          <h1>Note App</h1>
          <p>Markdown note-taking application</p>
        </div>
      </MantineProvider>
    </>
  )
}

export default App
