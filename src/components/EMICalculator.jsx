import { useState } from 'react'

function EMICalculator() {
  const [amount, setAmount] = useState('')
  const [interestRate, setInterestRate] = useState('')
  const [tenure, setTenure] = useState('')
  const [errors, setErrors] = useState({})
  const [emi, setEmi] = useState(null)
  const [totalInterest, setTotalInterest] = useState(null)
  const [totalPayment, setTotalPayment] = useState(null)

  function clearResults() {
    setEmi(null)
    setTotalInterest(null)
    setTotalPayment(null)
  }

  function handleInputChange(event, setValue) {
    setValue(event.target.value)
    setErrors({})
    clearResults()
  }

  function validateInputs() {
    const newErrors = {}
    const loanAmount = Number(amount)
    const annualInterestRate = Number(interestRate)
    const loanTenure = Number(tenure)

    if (amount.trim() === '' || !Number.isFinite(loanAmount) || loanAmount <= 0) {
      newErrors.amount = 'Please enter a valid loan amount.'
    }

    if (
      interestRate.trim() === '' ||
      !Number.isFinite(annualInterestRate) ||
      annualInterestRate < 0 ||
      annualInterestRate > 100
    ) {
      newErrors.interestRate = 'Please enter a valid interest rate.'
    }

    if (
      tenure.trim() === '' ||
      !Number.isFinite(loanTenure) ||
      loanTenure <= 0 ||
      !Number.isInteger(loanTenure)
    ) {
      newErrors.tenure = 'Please enter a valid loan tenure.'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  function calculateEMI(event) {
    event.preventDefault()
    clearResults()

    if (!validateInputs()) {
      return
    }

    const principal = Number(amount)
    const monthlyRate = Number(interestRate) / 12 / 100
    const totalMonths = Number(tenure) * 12
    let monthlyEMI

    if (monthlyRate === 0) {
      monthlyEMI = principal / totalMonths
    } else {
      const ratePower = Math.pow(1 + monthlyRate, totalMonths)
      monthlyEMI = (principal * monthlyRate * ratePower) / (ratePower - 1)
    }

    const repayment = monthlyEMI * totalMonths
    const interest = repayment - principal

    if (!Number.isFinite(monthlyEMI) || !Number.isFinite(repayment) || !Number.isFinite(interest)) {
      setErrors({ form: 'Unable to calculate EMI. Please check the values and try again.' })
      return
    }

    setErrors({})
    setEmi(monthlyEMI)
    setTotalInterest(interest)
    setTotalPayment(repayment)
  }

  function resetForm() {
    setAmount('')
    setInterestRate('')
    setTenure('')
    setErrors({})
    clearResults()
  }

  function formatCurrency(value) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value)
  }

  return (
    <section className="calculator" aria-labelledby="calculator-title">
      <header className="calculator-header">
        <span className="accent-line" aria-hidden="true"></span>
        <h1 className="heading" id="calculator-title">Loan EMI Calculator</h1>
        <p>Calculate your monthly EMI and plan your loan repayment.</p>
      </header>

      <form onSubmit={calculateEMI} noValidate>
        <div className="input-group">
          <label htmlFor="amount">Loan amount (₹)</label>
          <input
            id="amount"
            type="number"
            min="0"
            step="any"
            placeholder="For example: 100000"
            value={amount}
            onChange={(event) => handleInputChange(event, setAmount)}
            aria-describedby={errors.amount ? 'amount-error' : undefined}
            aria-invalid={Boolean(errors.amount)}
          />
          {errors.amount && <p className="error" id="amount-error">{errors.amount}</p>}
        </div>

        <div className="input-group">
          <label htmlFor="interestRate">Annual interest rate (%)</label>
          <input
            id="interestRate"
            type="number"
            min="0"
            max="100"
            step="0.01"
            placeholder="For example: 12"
            value={interestRate}
            onChange={(event) => handleInputChange(event, setInterestRate)}
            aria-describedby={errors.interestRate ? 'interest-rate-error' : undefined}
            aria-invalid={Boolean(errors.interestRate)}
          />
          {errors.interestRate && <p className="error" id="interest-rate-error">{errors.interestRate}</p>}
        </div>

        <div className="input-group">
          <label htmlFor="tenure">Loan tenure (years)</label>
          <input
            id="tenure"
            type="number"
            min="1"
            step="1"
            placeholder="For example: 5"
            value={tenure}
            onChange={(event) => handleInputChange(event, setTenure)}
            aria-describedby={errors.tenure ? 'tenure-error' : undefined}
            aria-invalid={Boolean(errors.tenure)}
          />
          {errors.tenure && <p className="error" id="tenure-error">{errors.tenure}</p>}
        </div>

        {errors.form && <p className="error form-error" role="alert">{errors.form}</p>}

        <div className="button-group">
          <button className="calculate-btn" type="submit">Calculate EMI</button>
          <button className="reset-btn" type="button" onClick={resetForm}>Reset</button>
        </div>
      </form>

      {emi !== null && (
        <section className="result-box" aria-live="polite" aria-label="EMI calculation results">
          <p className="result-label">Monthly EMI</p>
          <p className="emi-value">{formatCurrency(emi)}</p>
          <div className="result-row">
            <span>Total interest payable</span>
            <strong>{formatCurrency(totalInterest)}</strong>
          </div>
          <div className="result-row">
            <span>Total repayment amount</span>
            <strong>{formatCurrency(totalPayment)}</strong>
          </div>
        </section>
      )}
    </section>
  )
}

export default EMICalculator
