import { baseApi } from './baseApi';

export interface AashramPerson {
  aashramId: string;
  name: string;
  team: string;
  teamLabel: string;
  phase: 1 | 2;
}

export interface RegisterRequest {
  name: string;
  age: number | string;
  city: string;
  phone: string;
}

export interface RegisterResult {
  alreadyRegistered: boolean;
  participant: AashramPerson;
}

export interface CheckInResult extends AashramPerson {
  alreadyMarked: boolean;
  session: string;
  sessionTime: string;
  date: string;
  displayDate: string;
  time: string;
}

export interface MyTeamResult extends AashramPerson {
  displayDate: string;
}

export interface AashramTeamRow {
  key: string;
  label: string;
  members: number;
  today: number;
  overall: number;
}

export interface AashramSessionRow {
  slug: string;
  name: string;
  time: string;
  start: string;
  byTeam: Record<string, number>;
  total: number;
}

export interface AashramStats {
  date: string;
  today: string;
  displayDate: string;
  phase: 1 | 2;
  totalRegistered: number;
  maxRegistrations: number;
  totalToday: number;
  teams: AashramTeamRow[];
  sessions: AashramSessionRow[];
  topTeamToday: string | null;
  overallLeader: string | null;
  gameDates: string[];
}

export interface AashramParticipantRow {
  _id: string;
  aashramId: string;
  name: string;
  age: number;
  city: string;
  phone: string;
  teamPhaseOne: string;
  teamPhaseTwo: string;
  currentTeam: string;
  createdAt: string;
}

export interface AashramParticipantList {
  total: number;
  page: number;
  limit: number;
  items: AashramParticipantRow[];
}

interface Envelope<T> {
  success: boolean;
  data: T;
}

export const aashramApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    aashramRegister: builder.mutation<RegisterResult, RegisterRequest>({
      query: (body) => ({ url: '/aashram/register', method: 'POST', body }),
      transformResponse: (r: Envelope<RegisterResult>) => r.data,
    }),
    aashramCheckIn: builder.mutation<CheckInResult, { session: string; phone: string }>({
      query: (body) => ({ url: '/aashram/check-in', method: 'POST', body }),
      transformResponse: (r: Envelope<CheckInResult>) => r.data,
    }),
    aashramMyTeam: builder.mutation<MyTeamResult, { phone: string }>({
      query: (body) => ({ url: '/aashram/my-team', method: 'POST', body }),
      transformResponse: (r: Envelope<MyTeamResult>) => r.data,
    }),

    // Admin
    getAashramStats: builder.query<AashramStats, string | void>({
      query: (date) => ({ url: '/admin/aashram/stats', params: date ? { date } : undefined }),
      transformResponse: (r: Envelope<AashramStats>) => r.data,
      providesTags: ['Aashram'],
    }),
    getAashramParticipants: builder.query<AashramParticipantList, { search?: string; page?: number; limit?: number }>({
      query: (params) => ({ url: '/admin/aashram/participants', params }),
      transformResponse: (r: Envelope<AashramParticipantList>) => r.data,
      providesTags: ['Aashram'],
    }),
    deleteAashramParticipant: builder.mutation<void, string>({
      query: (id) => ({ url: `/admin/aashram/participants/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Aashram'],
    }),
    resetAashramData: builder.mutation<void, void>({
      query: () => ({ url: '/admin/aashram/reset', method: 'POST', body: { confirm: 'RESET' } }),
      invalidatesTags: ['Aashram'],
    }),
    getAashramSettings: builder.query<{ reportEmails: string[] }, void>({
      query: () => '/admin/aashram/settings',
      transformResponse: (r: Envelope<{ reportEmails: string[] }>) => r.data,
      providesTags: ['Aashram'],
    }),
    updateAashramSettings: builder.mutation<{ reportEmails: string[] }, { reportEmails: string[] }>({
      query: (body) => ({ url: '/admin/aashram/settings', method: 'PUT', body }),
      transformResponse: (r: Envelope<{ reportEmails: string[] }>) => r.data,
      invalidatesTags: ['Aashram'],
    }),
    sendAashramReport: builder.mutation<{ sentTo: string[] }, { date?: string }>({
      query: (body) => ({ url: '/admin/aashram/send-report', method: 'POST', body }),
      transformResponse: (r: Envelope<{ sentTo: string[] }>) => r.data,
    }),
    exportAashramExcel: builder.mutation<string, { date?: string }>({
      query: ({ date }) => ({
        url: '/admin/aashram/export',
        params: date ? { date } : undefined,
        responseHandler: async (response) => {
          if (!response.ok) return response.json();
          const blob = await response.blob();
          return URL.createObjectURL(blob);
        },
        cache: 'no-cache',
      }),
    }),
  }),
});

export const {
  useAashramRegisterMutation,
  useAashramCheckInMutation,
  useAashramMyTeamMutation,
  useGetAashramStatsQuery,
  useGetAashramParticipantsQuery,
  useDeleteAashramParticipantMutation,
  useResetAashramDataMutation,
  useGetAashramSettingsQuery,
  useUpdateAashramSettingsMutation,
  useSendAashramReportMutation,
  useExportAashramExcelMutation,
} = aashramApi;
