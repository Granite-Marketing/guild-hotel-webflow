// Runs inside the page. Every dropdown choice a visitor would read in lowercase, as sentences; empty means all is well.
// The select's own text-transform counts too: Safari cases the open list by the select, not by its options.
export function dropdownCaseProblems() {
  return [...document.querySelectorAll('select')].flatMap((select) =>
    [...select.options].filter((option) => option.value !== '').flatMap((option) => {
      const text = option.textContent.trim()
      const forced = [select, option].map((element) => getComputedStyle(element).textTransform).find((value) => value !== 'none')
      const problem = forced ? `text-transform is ${forced}` : /^\p{Ll}/u.test(text) ? 'starts in lowercase' : ''
      return problem ? [`dropdown "${select.name || select.id}" choice "${text}": ${problem}`] : []
    }),
  )
}
