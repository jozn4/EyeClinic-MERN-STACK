import React from 'react';
import { 
  KeyboardArrowUp as KeyboardArrowUpIcon,
  Person as PersonIcon,
  Group as GroupIcon
} from '@mui/icons-material';
import { 
  Card, 
  CardContent, 
  Typography, 
  Stack, 
  Box, 
  useTheme,
  styled 
} from '@mui/material';
import { Link } from 'react-router-dom';

const WidgetContainer = styled(Card)(({ theme }) => ({
  flex: 1,
  padding: theme.spacing(2),
  boxShadow: theme.shadows[2],
  transition: 'all 0.3s ease',
  '&:hover': {
    transform: 'translateY(-5px)',
    boxShadow: theme.shadows[4],
  },
}));

const PercentageBadge = styled(Box)(({ theme, positive }) => ({
  display: 'flex',
  alignItems: 'center',
  color: positive ? theme.palette.success.main : theme.palette.error.main,
  backgroundColor: positive 
    ? theme.palette.success.light 
    : theme.palette.error.light,
  padding: theme.spacing(0.5, 1),
  borderRadius: theme.shape.borderRadius,
  fontSize: '0.8rem',
  fontWeight: 'bold',
}));

const Widget = ({ type = 'users' }) => {
  const theme = useTheme();
  
  // Data based on widget type
  const widgetData = {
    users: {
      title: 'USERS',
      count: 2345,
      link: '/users',
      icon: <PersonIcon fontSize="large" />,
      percentage: 20,
      positive: true,
    },
    // You can add more types like 'orders', 'revenue', etc.
  };

  const data = widgetData[type] || widgetData.users;

  return (
    <WidgetContainer>
      <CardContent>
        <Stack 
          direction="row" 
          justifyContent="space-between" 
          alignItems="center"
        >
          {/* Left side */}
          <Stack spacing={1}>
            <Typography 
              variant="subtitle2" 
              color="text.secondary"
              sx={{ textTransform: 'uppercase', fontWeight: 'bold' }}
            >
              {data.title}
            </Typography>
            
            <Typography variant="h4" fontWeight="bold">
              {data.count.toLocaleString()}
            </Typography>
            
            <Typography 
              component={Link} 
              to={data.link}
              variant="body2"
              sx={{ 
                textDecoration: 'none',
                color: theme.palette.primary.main,
                '&:hover': {
                  textDecoration: 'underline',
                }
              }}
            >
              View all
            </Typography>
          </Stack>

          {/* Right side */}
          <Stack alignItems="flex-end" spacing={1}>
            <PercentageBadge positive={data.positive}>
              <KeyboardArrowUpIcon fontSize="small" />
              {data.percentage}%
            </PercentageBadge>
            
            <Box
              sx={{
                backgroundColor: theme.palette.primary.light,
                borderRadius: '50%',
                padding: theme.spacing(1.5),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: theme.palette.primary.main,
              }}
            >
              {data.icon}
            </Box>
          </Stack>
        </Stack>
      </CardContent>
    </WidgetContainer>
  );
};

export default Widget;