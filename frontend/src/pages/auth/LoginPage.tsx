import React, { useState } from 'react';
import {
  Box, Typography, TextField, Button, Tab, Tabs, Paper,
  CircularProgress, Alert,
} from '@mui/material';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@apollo/client';
import { useNavigate } from 'react-router-dom';
import { LOGIN, REGISTER } from '../../graphql/mutations/cardNews';
import { useAppDispatch } from '../../store';
import { setCredentials } from '../../store/slices/authSlice';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

const loginSchema = z.object({
  email: z.string().email('올바른 이메일을 입력하세요'),
  password: z.string().min(6, '비밀번호는 6자 이상이어야 합니다'),
});

const registerSchema = loginSchema.extend({
  nickname: z.string().min(2, '닉네임은 2자 이상이어야 합니다').optional(),
});

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [tab, setTab] = useState(0);
  const [error, setError] = useState('');

  const [login, { loading: loginLoading }] = useMutation(LOGIN);
  const [register, { loading: registerLoading }] = useMutation(REGISTER);

  const isLoading = loginLoading || registerLoading;

  const {
    register: formRegister,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm | RegisterForm>({
    resolver: zodResolver(tab === 0 ? loginSchema : registerSchema),
  });

  const onSubmit = async (data: LoginForm | RegisterForm) => {
    setError('');
    try {
      if (tab === 0) {
        const res = await login({ variables: { input: data } });
        const result = res.data?.login;
        if (!result?.success) { setError(result?.message || '로그인 실패'); return; }
        dispatch(setCredentials({ user: result.user, accessToken: result.accessToken }));
        navigate('/dashboard');
      } else {
        const res = await register({ variables: { input: data } });
        const result = res.data?.register;
        if (!result?.success) { setError(result?.message || '회원가입 실패'); return; }
        dispatch(setCredentials({ user: result.user, accessToken: result.accessToken }));
        navigate('/dashboard');
      }
    } catch (e) {
      setError('네트워크 오류가 발생했습니다.');
    }
  };

  const fieldSx = {
    '& .MuiOutlinedInput-root': {
      color: '#e2e8f0',
      '& fieldset': { borderColor: 'rgba(255,255,255,0.15)' },
      '&:hover fieldset': { borderColor: '#7c3aed' },
      '&.Mui-focused fieldset': { borderColor: '#7c3aed' },
    },
    '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.4)' },
    '& .MuiInputLabel-root.Mui-focused': { color: '#a78bfa' },
    '& .MuiFormHelperText-root': { color: '#ef4444' },
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#0a0a14', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Box sx={{ width: '100%', maxWidth: 440, px: 2 }}>
        {/* 로고 */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
            <Box sx={{ width: 40, height: 40, borderRadius: 2, background: 'linear-gradient(135deg, #7c3aed, #db2777)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <AutoAwesomeIcon sx={{ color: '#fff', fontSize: 20 }} />
            </Box>
            <Typography sx={{ fontSize: '1.5rem', fontWeight: 900, color: '#e2e8f0', letterSpacing: '-0.5px' }}>
              CardMaker
            </Typography>
          </Box>
          <Typography sx={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.9rem' }}>
            인스타그램 카드뉴스를 쉽고 빠르게
          </Typography>
        </Box>

        <Paper sx={{ bgcolor: '#1a1a2e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 3, p: 4 }}>
          <Tabs value={tab} onChange={(_, v) => setTab(v)} centered
            sx={{ mb: 3, '& .MuiTab-root': { color: 'rgba(255,255,255,0.4)' }, '& .Mui-selected': { color: '#a78bfa' }, '& .MuiTabs-indicator': { bgcolor: '#7c3aed' } }}>
            <Tab label="로그인" />
            <Tab label="회원가입" />
          </Tabs>

          {error && <Alert severity="error" sx={{ mb: 2, bgcolor: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)' }}>{error}</Alert>}

          <Box component="form" onSubmit={handleSubmit(onSubmit as any)} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {tab === 1 && (
              <TextField label="닉네임 (선택)" fullWidth {...formRegister('nickname')}
                error={!!(errors as any).nickname} helperText={(errors as any).nickname?.message} sx={fieldSx} />
            )}
            <TextField label="이메일" fullWidth type="email" {...formRegister('email')}
              error={!!errors.email} helperText={errors.email?.message} sx={fieldSx} />
            <TextField label="비밀번호" fullWidth type="password" {...formRegister('password')}
              error={!!errors.password} helperText={errors.password?.message} sx={fieldSx} />

            <Button type="submit" variant="contained" fullWidth disabled={isLoading}
              startIcon={isLoading ? <CircularProgress size={16} sx={{ color: '#fff' }} /> : null}
              sx={{ py: 1.5, background: 'linear-gradient(135deg, #7c3aed, #db2777)', fontWeight: 700, fontSize: '1rem', mt: 1, '&:hover': { background: 'linear-gradient(135deg, #6d28d9, #be185d)' } }}>
              {isLoading ? '처리 중...' : (tab === 0 ? '로그인' : '회원가입')}
            </Button>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
};

export default LoginPage;
