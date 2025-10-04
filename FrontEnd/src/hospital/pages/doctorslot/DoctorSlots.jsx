import { 
    Box, 
    Button, 
    Card, 
    FormControl, 
    InputLabel, 
    MenuItem, 
    Select, 
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    Divider,
    Grid,
    IconButton
  } from '@mui/material'
  import React, { useState, useEffect } from 'react'
  import axios from 'axios'
  import { useParams } from 'react-router-dom'
  import { Bounce, ToastContainer, toast } from 'react-toastify'
  import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
  import { TimePicker } from '@mui/x-date-pickers/TimePicker'
  import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
  import { DemoContainer } from '@mui/x-date-pickers/internals/demo'
  import dayjs from 'dayjs'
  import { Schedule, Add, Delete } from '@mui/icons-material'
  
  const Doctorslots = () => {
      const [slotDatas, setSlotDatas] = useState([])
      const [availableSlots, setAvailableSlots] = useState([])
      const [doctorSlots, setDoctorSlots] = useState([])
      const { id } = useParams()
  
      const notify = (message, type = "success") => {
          toast(message, {
              type,
              position: "top-right",
              autoClose: 3000,
              hideProgressBar: false,
              newestOnTop: false,
              closeOnClick: false,
              rtl: false,
              pauseOnFocusLoss: true,
              draggable: true,
              pauseOnHover: true,
              theme: "light",
              transition: Bounce
          })
      }
  
      const handleFetchSlot = async () => {
          try {
              // Get all slots
              const slotRes = await axios.get("http://localhost:5000/Slot/")
              const allSlots = slotRes.data.slot
              
              // Get doctor's already assigned slots
              const doctorSlotsRes = await axios.get(`http://localhost:5000/doctordoctorslotslot/${id}`)
              const assignedSlotIds = doctorSlotsRes.data.doctorslots.map(slot => slot.slotId.toString())
            
              
              
              // Filter out already assigned slots
              const available = allSlots.filter(slot => !assignedSlotIds.includes(slot._id.toString()))
              
              setSlotDatas(allSlots)
              setAvailableSlots(available)
              setDoctorSlots(doctorSlotsRes.data.doctorslots)
          } catch (error) {
              console.error("Error fetching slots:", error)
              notify("Error fetching slot data", "error")
          }
      }
  
      const [slotid, setSlotId] = useState("")
      const [slotstime, setSlotstime] = useState(null)
      const [slotetime, setSlotetime] = useState(null)
      const [isSubmitting, setIsSubmitting] = useState(false)
  
      const handleSubmit = async (e) => {
          e.preventDefault()
          
          if (!slotid || !slotstime || !slotetime) {
              notify("Please fill all fields", "error")
              return
          }
          
          const startTime = dayjs(slotstime)
          const endTime = dayjs(slotetime)
          
          if (startTime.isAfter(endTime)) {
              notify("End time must be after start time", "error")
              return
          }
  
          setIsSubmitting(true)
          
          try {
              const data = {
                  slotId: slotid,
                  doctorId: id,
                  slotStime: startTime.format("hh:mm A"),
                  slotEtime: endTime.format("hh:mm A")
              }
  
              const response = await axios.post("http://localhost:5000/Doctorslot/", data)
              
              if (response.data.error) {
                  notify(response.data.message, "error")
              } else {
                  notify("Slot Added Successfully")
                  handleFetchSlot()
                  setSlotId("")
                  setSlotstime(null)
                  setSlotetime(null)
              }
          } catch (error) {
              console.error("Slot Already Added:", error)
              notify("Slot Already Added", "error")
          } finally {
              setIsSubmitting(false)
          }
      }
  
      const handleDeleteSlot = async (slotId) => {
          try {
              await axios.delete(`http://localhost:5000/Doctorslot/${slotId}`)
              notify("Slot removed successfully")
              handleFetchSlot()
          } catch (error) {
              console.error("Error deleting slot:", error)
              notify("Error removing slot", "error")
          }
      }
  
      useEffect(() => {
          handleFetchSlot()
      }, [id])
  
      return (
          <Box sx={{ p: 3, maxWidth: 1200, margin: '0 auto' }}>
              <ToastContainer />
              
              <Typography variant="h4" gutterBottom sx={{ 
                  fontWeight: 'bold', 
                  color: '#22676c',
                  mb: 4,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2
              }}>
                  <Schedule fontSize="large" /> Doctor Slots Management
              </Typography>
              
              <Grid container spacing={4}>
                  <Grid item xs={12} md={6}>
                      <Card sx={{ 
                          p: 3,
                          borderRadius: 3,
                          boxShadow: 3,
                          backgroundColor: '#ffffff'
                      }}>
                          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600, color: '#22676c' }}>
                              Add New Slot
                          </Typography>
                          
                          <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                              <FormControl fullWidth>
                                  <InputLabel id="slotid">Available Slots</InputLabel>
                                  <Select
                                      labelId="slotid"
                                      id="slotid"
                                      value={slotid}
                                      label="Available Slots"
                                      onChange={(e) => setSlotId(e.target.value)}
                                      disabled={isSubmitting}
                                  >
                                      <MenuItem value="">
                                          <em>Select a slot</em>
                                      </MenuItem>
                                      {availableSlots.map((row, index) => (
                                          <MenuItem key={index} value={row._id}>
                                              {row.slotNumber}
                                          </MenuItem>
                                      ))}
                                  </Select>
                              </FormControl>
                              
                              <LocalizationProvider dateAdapter={AdapterDayjs}>
                                  <DemoContainer components={['TimePicker']} sx={{ p: 0 }}>
                                      <TimePicker 
                                          label="Start time"
                                          value={slotstime}
                                          onChange={(newValue) => setSlotstime(newValue)}
                                          disabled={isSubmitting}
                                          sx={{ width: '100%' }}
                                      />
                                  </DemoContainer>
                              </LocalizationProvider>
  
                              <LocalizationProvider dateAdapter={AdapterDayjs}>
                                  <DemoContainer components={['TimePicker']} sx={{ p: 0 }}>
                                      <TimePicker 
                                          label="End time"
                                          value={slotetime}
                                          onChange={(newValue) => setSlotetime(newValue)}
                                          disabled={isSubmitting}
                                          sx={{ width: '100%' }}
                                      />
                                  </DemoContainer>
                              </LocalizationProvider>
  
                              <Button 
                                  type='submit' 
                                  variant="contained"
                                  startIcon={<Add />}
                                  disabled={isSubmitting}
                                  sx={{
                                      backgroundColor: '#22676c',
                                      '&:hover': { backgroundColor: '#1a4d52' },
                                      py: 1.5,
                                      fontWeight: 'bold'
                                  }}
                              >
                                  {isSubmitting ? 'Adding Slot...' : 'Add Slot'}
                              </Button>
                          </Box>
                      </Card>
                  </Grid>
                  
                  <Grid item xs={12} md={6}>
                      <Card sx={{ 
                          p: 3,
                          borderRadius: 3,
                          boxShadow: 3,
                          backgroundColor: '#ffffff'
                      }}>
                          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600, color: '#22676c' }}>
                              Current Slots
                          </Typography>
                          
                          {doctorSlots.length > 0 ? (
                              <TableContainer component={Paper} sx={{ boxShadow: 'none', border: '1px solid #e0e0e0' }}>
                                  <Table size="small">
                                      <TableHead>
                                          <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                                              {/* <TableCell sx={{ fontWeight: 'bold' }}>Slot Number</TableCell> */}
                                              <TableCell sx={{ fontWeight: 'bold' }}>Time</TableCell>
                                              <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                                              <TableCell sx={{ fontWeight: 'bold' }}>Action</TableCell>
                                          </TableRow>
                                      </TableHead>
                                      <TableBody>
                                          {doctorSlots.map((slot) => {
                                              const slotData = slotDatas.find(s => s._id === slot.slotId)
                                              console.log(slotDatas);
                                              
                                              return (
                                                
                                                  <TableRow key={slot._id}>
                                                {/* //       <TableCell>{slotData?.slotNumber || 'N/A'}</TableCell> */}
                                                      <TableCell>
                                                          {slot.slotStime} - {slot.slotEtime}
                                                      </TableCell>
                                                      <TableCell>
                                                          <Chip 
                                                              label="Active" 
                                                              color="success" 
                                                              size="small"
                                                              sx={{ borderRadius: 1 }}
                                                          />
                                                      </TableCell>
                                                      <TableCell>
                                                          <IconButton
                                                              size="small"
                                                              color="error"
                                                              onClick={() => handleDeleteSlot(slot._id)}
                                                          >
                                                              <Delete fontSize="small" />
                                                          </IconButton>
                                                      </TableCell>
                                                  </TableRow>
                                              )
                                          })}
                                      </TableBody>
                                  </Table>
                              </TableContainer>
                          ) : (
                              <Box sx={{ 
                                  p: 4, 
                                  textAlign: 'center',
                                  backgroundColor: '#fafafa',
                                  borderRadius: 2
                              }}>
                                  <Typography variant="body1" color="textSecondary">
                                      No slots have been added for this doctor yet.
                                  </Typography>
                              </Box>
                          )}
                      </Card>
                  </Grid>
              </Grid>
          </Box>
      )
  }
  
  export default Doctorslots