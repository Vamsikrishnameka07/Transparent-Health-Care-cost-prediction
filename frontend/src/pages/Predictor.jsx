import React, { useState, useEffect } from 'react'
import axios from 'axios'
import Field from '../components/Field'
import Skeleton from '../components/Skeleton'
import WhatIfSimulator from '../components/WhatIfSimulator'
import { motion } from 'framer-motion'
import { toast } from 'react-toastify'
import { useAuth } from '../context/AuthContext'
import clsx from 'clsx'

export default function Predictor() {
  const { user } = useAuth()
  const [form, setForm] = useState({
    age: '',
    sex: '',
    bmi: '',
    children: '',
    smoker: '',
    region: ''
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [showSimulator, setShowSimulator] = useState(false)
  const [showBmiCalc, setShowBmiCalc] = useState(false)
  const [bmiInputs, setBmiInputs] = useState({ height: '', weight: '' })
  const [bmiResult, setBmiResult] = useState(null)

  const handle = (k, v) => setForm(prev => ({ ...prev, [k]: v }))

  const validate = () => {
    let e = {}
    if (form.age === '' || Number(form.age) < 0) e.age = 'Age must be ≥ 0'
    if (form.bmi === '' || Number(form.bmi) < 0) e.bmi = 'BMI must be ≥ 0'
    if (form.children === '' || Number(form.children) < 0)
      e.children = 'Children must be ≥ 0'
    if (!form.sex) e.sex = 'Select sex'
    if (!form.smoker) e.smoker = 'Select smoker'
    if (!form.region) e.region = 'Select region'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const calculateBMI = () => {
    const h = Number(bmiInputs.height)
    const w = Number(bmiInputs.weight)

    if (!h || h <= 0 || !w || w <= 0) {
      toast.error('Please enter valid positive height and weight')
      return
    }

    // Convert cm to m if height > 3 (heuristic)
    const heightInMeters = h > 3 ? h / 100 : h

    const bmiVal = w / (heightInMeters * heightInMeters)
    const bmiRounded = parseFloat(bmiVal.toFixed(2))

    let category = ''
    if (bmiRounded < 18.5) category = 'Underweight'
    else if (bmiRounded < 25) category = 'Normal'
    else if (bmiRounded < 30) category = 'Overweight'
    else category = 'Obese'

    setBmiResult({ value: bmiRounded, category })
    handle('bmi', bmiRounded) // Auto-fill main form
    setErrors(prev => ({ ...prev, bmi: null })) // Clear BMI error if any
  }

  const submit = async e => {
    e.preventDefault()
    setResult(null)

    if (!validate()) {
      toast.error('Please fix validation errors')
      return
    }

    setLoading(true)
    try {
      const payload = {
        age: Number(form.age),
        bmi: Number(form.bmi),
        children: Number(form.children),
        sex: form.sex,
        smoker: form.smoker,
        region: form.region
      }

      const res = await axios.post(
        'http://localhost:5000/predict',
        payload,
        { timeout: 60000 }
      )

      setResult(res.data)
      if (!res.data?.error) toast.success('Prediction ready')
      else toast.error(res.data.error)
    } catch (err) {
      toast.error(
        'Prediction error: ' +
        (err?.response?.data?.error || err.message)
      )
      setResult({ error: err.message })
    } finally {
      setLoading(false)
    }
  }



  return (
    <div className="max-w-5xl mx-auto space-y-8">


      {/* ---------------- INPUT CARD ---------------- */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card bg-white/80 backdrop-blur-lg border border-white/50 shadow-xl overflow-hidden"
      >
        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <h2 className="text-xl font-display font-semibold text-slate-800">New Prediction</h2>
            <p className="text-sm text-slate-500">Enter patient details to estimate costs</p>
          </div>

          <div className="flex items-center space-x-2 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full border border-blue-100">
            <span className="text-xs font-medium">Predicting for:</span>
            <span className="text-sm font-bold">{user?.email?.split('@')[0]}</span>
          </div>
        </div>

        <div className="p-8">
          <form onSubmit={submit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Field
                label="Age"
                type="number"
                min={0}
                max={120}
                value={form.age}
                onChange={v => handle('age', v)}
                error={errors.age}
              />

              <Field
                label="Sex"
                type="select"
                value={form.sex}
                onChange={v => handle('sex', v)}
                options={['male', 'female']}
                error={errors.sex}
              />

              <Field
                label="Children"
                type="number"
                min={0}
                max={10}
                value={form.children}
                onChange={v => handle('children', v)}
                error={errors.children}
              />

              <div className="lg:col-span-1">
                <Field
                  label="BMI"
                  type="number"
                  min={10}
                  max={60}
                  step="0.1"
                  value={form.bmi}
                  onChange={v => handle('bmi', v)}
                  error={errors.bmi}
                />
                <div className="mt-2 text-right">
                  <button
                    type="button"
                    onClick={() => setShowBmiCalc(!showBmiCalc)}
                    className="text-xs font-medium text-primary-600 hover:text-primary-700 hover:underline flex items-center justify-end ml-auto"
                  >
                    <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                    {showBmiCalc ? 'Close Calculator' : "Calculate BMI"}
                  </button>
                </div>
              </div>

              {/* BMI Calculator Expandable Panel */}
              {showBmiCalc && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="col-span-full bg-slate-50 rounded-xl p-4 border border-slate-200 shadow-inner"
                >
                  <h4 className="text-sm font-semibold text-slate-700 mb-3">BMI Helper</h4>
                  <div className="flex flex-col md:flex-row gap-4 items-end">
                    <div className="flex-1">
                      <label className="text-xs font-medium text-slate-500 mb-1 block">Height (cm)</label>
                      <input
                        type="number"
                        className="input-primary py-2 text-sm" // smaller input
                        placeholder="e.g. 175"
                        value={bmiInputs.height}
                        onChange={e => setBmiInputs(prev => ({ ...prev, height: e.target.value }))}
                      />
                    </div>
                    <div className="flex-1">
                      <label className="text-xs font-medium text-slate-500 mb-1 block">Weight (kg)</label>
                      <input
                        type="number"
                        className="input-primary py-2 text-sm"
                        placeholder="e.g. 70"
                        value={bmiInputs.weight}
                        onChange={e => setBmiInputs(prev => ({ ...prev, weight: e.target.value }))}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={calculateBMI}
                      className="btn btn-primary py-2 text-sm"
                    >
                      Calculate & Use
                    </button>
                  </div>

                  {bmiResult && (
                    <div className="mt-3 flex items-center text-sm">
                      <span className="font-semibold text-slate-700 mr-2">Result: {bmiResult.value}</span>
                      <span className={clsx(
                        "px-2 py-0.5 rounded text-xs font-bold uppercase",
                        bmiResult.category === 'Normal' ? "bg-green-100 text-green-700" :
                          bmiResult.category === 'Obese' ? "bg-red-100 text-red-700" : "bg-orange-100 text-orange-700"
                      )}>{bmiResult.category}</span>
                      <span className="text-xs text-slate-400 ml-auto">Value auto-filled above</span>
                    </div>
                  )}
                </motion.div>
              )}

              <Field
                label="Smoker"
                type="select"
                value={form.smoker}
                onChange={v => handle('smoker', v)}
                options={['yes', 'no']}
                error={errors.smoker}
              />

              <Field
                label="Region"
                type="select"
                value={form.region}
                onChange={v => handle('region', v)}
                options={['southeast', 'southwest', 'northwest', 'northeast']}
                error={errors.region}
              />
            </div>

            <div className="flex items-center justify-end gap-4 pt-4 border-t border-slate-100">
              <button
                type="button"
                className="btn btn-secondary text-sm"
                onClick={() => {
                  setForm({ age: '', sex: '', bmi: '', children: '', smoker: '', region: '' })
                  setErrors({})
                  setResult(null)
                }}
              >
                Clear Form
              </button>

              <motion.button
                type="submit"
                whileTap={{ scale: 0.98 }}
                className="btn bg-primary-600 text-black hover:bg-primary-700 shadow-lg shadow-primary-500/30 min-w-[150px] flex justify-center items-center"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    Optimizing...
                  </>
                ) : (
                  <>
                    Predict Costs
                    <svg className="ml-2 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                  </>
                )}
              </motion.button>
            </div>
          </form>
        </div>
      </motion.div>

      {/* ---------------- RESULT CARD ---------------- */}
      {loading && (
        <div className="card text-center py-12">
          <Skeleton rows={1} />
          <p className="text-slate-500 mt-4 animate-pulse">Running advanced actuarial models...</p>
        </div>
      )}

      {result && result.expected_cost && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-2xl overflow-hidden shadow-2xl bg-white border border-slate-200"
        >
          {/* Header Bar */}
          <div className="bg-gradient-to-r from-primary-600 to-primary-800 px-8 py-6 text-white flex justify-between items-center">
            <div>
              <h3 className="text-lg font-medium text-primary-100">Estimated Annual Cost</h3>
              <div className="flex items-baseline mt-1">
                <span className="text-4xl font-bold tracking-tight">${result.expected_cost.toLocaleString()}</span>
                <span className="ml-2 text-primary-200 text-sm">per year</span>
              </div>
            </div>

            {result.uncertainty_level && (
              <div className={clsx(
                "px-4 py-2 rounded-lg backdrop-blur-md border border-white/20 flex flex-col items-center",
                result.uncertainty_level === 'low' ? "bg-green-500/20" :
                  result.uncertainty_level === 'moderate' ? "bg-yellow-500/20" : "bg-red-500/20"
              )}>
                <span className="text-xs font-bold uppercase tracking-wider opacity-80">Risk Level</span>
                <span className="font-bold text-white">{result.uncertainty_level.toUpperCase()}</span>
              </div>
            )}
          </div>

          <div className="p-8">
            {/* Range Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {result.range_80 && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center text-slate-500 mb-2">
                    <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    <span className="text-xs font-bold uppercase">Likely Range (80% Conf.)</span>
                  </div>
                  <div className="text-xl font-bold text-slate-800">
                    ${result.range_80[0]?.toLocaleString()} <span className="text-slate-400 mx-1">–</span> ${result.range_80[1]?.toLocaleString()}
                  </div>
                </div>
              )}

              {result.range_95 && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center text-slate-500 mb-2">
                    <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                    <span className="text-xs font-bold uppercase">Worst Case (95% Conf.)</span>
                  </div>
                  <div className="text-xl font-bold text-slate-800">
                    Up to ${result.range_95[1]?.toLocaleString()}
                  </div>
                </div>
              )}
            </div>

            {result.uncertainty_interpretation && (
              <div className="mb-8 p-4 bg-primary-50 text-primary-800 text-sm rounded-lg flex items-start">
                <svg className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                <span>{result.uncertainty_interpretation}</span>
              </div>
            )}

            {/* Explanations (LIME/SHAP) */}
            <div className="space-y-6">
              {result.shap_text && (
                <div>
                  <h4 className="text-sm font-bold text-slate-900 mb-2">Global Feature Factors</h4>
                  <p className="text-sm text-slate-600 leading-relaxed">{result.shap_text}</p>
                </div>
              )}

              {result.shap_money && (
                <div>
                  <h4 className="text-sm font-bold text-slate-900 mb-3">Cost Breakdown</h4>
                  <div className="space-y-2">
                    {result.shap_money.map((row, idx) => (
                      <div key={idx} className="flex justify-between items-center text-sm p-2 hover:bg-slate-50 rounded transition-colors group">
                        <span className="text-slate-600 font-medium group-hover:text-slate-900">{row.label}</span>
                        <span className={clsx("font-bold", row.amount >= 0 ? 'text-red-500' : 'text-green-500')}>
                          {row.amount >= 0 ? '+' : ''}${Math.abs(row.amount).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.lime_text && (
                <div className="p-4 bg-amber-50 border border-amber-100 rounded-lg">
                  <h4 className="text-sm font-bold text-amber-900 mb-1">Local Feature Factors</h4>
                  <p className="text-sm text-amber-800 leading-relaxed">{result.lime_text}</p>
                </div>
              )}
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowSimulator(!showSimulator)}
                className="w-full py-3 bg-gradient-to-r from-accent-500 to-accent-600 hover:from-accent-600 hover:to-accent-700 text-white rounded-lg font-bold shadow-lg shadow-accent-500/30 transition-all flex items-center justify-center"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
                {showSimulator ? 'Close Simulator' : 'Run What-If Simulation'}
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}

      {/* What-If Simulator */}
      {showSimulator && result && !result.error && (
        <WhatIfSimulator
          baselineInputs={{
            age: Number(form.age),
            sex: form.sex,
            bmi: Number(form.bmi),
            children: Number(form.children),
            smoker: form.smoker,
            region: form.region
          }}
          baselinePrediction={result.prediction}
          onClose={() => setShowSimulator(false)}
        />
      )}
    </div>
  )
}
