import axios from 'axios'

export const executeCodeOnOneCompiler = async (
  language: string,
  code: string,
  input: string
) => {
  // Normalize the language name for OneCompiler (e.g., 'c++' to 'cpp')
  const mappedLanguage =
    language.toLowerCase() === 'c++' ? 'cpp' : language.toLowerCase()

  try {
    const response = await axios.post(
      'https://onecompiler-apis.p.rapidapi.com/api/v1/run',
      {
        language: mappedLanguage,
        stdin: input,
        files: [
          {
            name: `index.${mappedLanguage}`,
            content: code,
          },
        ],
      },
      {
        timeout: 10000, // 10 seconds timeout
        headers: {
          'x-rapidapi-key': process.env.RAPIDAPI_KEY,
          'x-rapidapi-host': 'onecompiler-apis.p.rapidapi.com',
          'Content-Type': 'application/json',
        },
      }
    )

    const data = response.data

    // OneCompiler returns stdout, stderr, and exception.
    // We combine errors and determine a success code (0 = pass, 1 = fail)
    const stdout = data.stdout ? String(data.stdout) : ''
    const stderr = data.stderr
      ? String(data.stderr)
      : data.exception
        ? String(data.exception)
        : ''
    const looksSuccess =
      data.status === 'success' ||
      data.executionResult === 'success' ||
      data.code === 0

    const exitCode = looksSuccess && !data.exception ? 0 : 1
    return {
      stdout: stdout,
      stderr: stderr,
      code: exitCode,
    }
  } catch (error) {
    console.error('OneCompiler Execution Error:', error)
    throw new Error('Code execution engine failed.')
  }
}
