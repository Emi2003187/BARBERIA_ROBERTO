import React, { useState, useEffect, useRef } from 'react';
import '../../../styles/features/messages.css';

// Barbershop-main auth context (role-based permissions)
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import { useAuth } from 'barbershop-main/src/context/AuthContext.js';

interface Message {
  id?: number | null;
  chat?: number | string | null;
  chat_id?: number | string | null;
  mensaje?: string | null;
  imagen?: string | null;
  imagen_url?: string | null;
  fecha_envio?: string;
  remitente?: {
    id?: number;
    username?: string;
    nombres?: string;
    first_name?: string;
    imagen?: string;
  };
  destinatario_id?: number;
  remitente_id?: number;
  es_foro_principal?: boolean;
}

interface Chat {
  id: number;
  nombre?: string | null;
  tipo?: string;
  es_grupal?: boolean;
  creado_en?: string;
  actualizado_en?: string;
  esta_activo?: boolean;
  miembros_ids?: Array<number | string>;
}

interface Room {
  id: string;
  name: string;
  messages: Message[];
  description?: string;
  participants?: number[];
  tipo?: ChatType;
  esta_activo?: boolean;
}

type ChatType = 'GRUPAL' | 'DIRECTO' | 'FORO';

type AllowedMemberRole = 'admin' | 'administrador' | 'superadmin' | 'barbero' | 'barber';

interface UserApi {
  id?: number | string;
  username?: string;
  nombres?: string;
  apellidos?: string;
  first_name?: string;
  last_name?: string;
  correo?: string;
  email?: string;
  rol?: string;
  role?: string;
  is_staff?: boolean;
  is_superuser?: boolean;
  esta_activo?: boolean;
  is_active?: boolean;
}

interface UserOption {
  id: number;
  label: string;
  role: AllowedMemberRole | 'other';
}

const Messages: React.FC = () => {
  const { user } = useAuth() || ({} as any);
  const roleRaw = ((user as any)?.role || (user as any)?.rol || '').toString().toLowerCase();
  const canManageRooms = roleRaw === 'admin' || roleRaw === 'administrador' || roleRaw === 'superadmin';

  const [attachedImageFile, setAttachedImageFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isEditChatOpen, setIsEditChatOpen] = useState(false);
  const [editChatId, setEditChatId] = useState<number | null>(null);
  const [editChatNombre, setEditChatNombre] = useState('');
  const [editChatTipo, setEditChatTipo] = useState<ChatType>('GRUPAL');
  const [editChatSelectedUserId, setEditChatSelectedUserId] = useState<string>('');
  const [editChatMembers, setEditChatMembers] = useState<UserOption[]>([]);

  const getAuthHeaders = (includeJsonContentType: boolean) => {
    const headers: Record<string, string> = {
      Accept: 'application/json',
      'ngrok-skip-browser-warning': 'true'
    };

    const token = localStorage.getItem('token');
    if (token) headers.Authorization = `Token ${token}`;
    if (includeJsonContentType) headers['Content-Type'] = 'application/json';

    return headers;
  };

  const getCurrentUserId = (): number | null => {
    const candidate =
      (user as any)?.id ??
      (user as any)?.usuario_id ??
      (user as any)?.user_id ??
      (user as any)?.pk;

    const asNumber = typeof candidate === 'string' ? Number(candidate) : candidate;
    return Number.isFinite(asNumber) ? (asNumber as number) : null;
  };

  const currentUserId = getCurrentUserId();

  const isMessageFromCurrentUser = (msg: Message): boolean => {
    if (!currentUserId) {
      // Fallback for optimistic messages when we couldn't resolve id
      const who = (msg.remitente && (msg.remitente.username || msg.remitente.nombres || msg.remitente.first_name)) || '';
      return who.toString().toLowerCase() === 'yo';
    }

    const senderCandidate =
      msg.remitente_id ??
      msg.remitente?.id;

    const senderId = typeof senderCandidate === 'string' ? Number(senderCandidate) : senderCandidate;
    return Number.isFinite(senderId) && Number(senderId) === currentUserId;
  };

  const getAvatarData = (msg: Message) => {
    const isMe = isMessageFromCurrentUser(msg);
    const name =
      msg.remitente?.nombres ||
      msg.remitente?.first_name ||
      msg.remitente?.username ||
      (isMe ? 'Yo' : 'U');

    const imageUrl =
      msg.remitente?.imagen ||
      (isMe ? (user as any)?.imagen : undefined);

    const initial = (name?.toString()?.trim()?.[0] || 'U').toUpperCase();
    return { isMe, name, imageUrl, initial };
  };

  const [rooms, setRooms] = useState<{ [key: string]: Room }>({});
  const [currentRoom, setCurrentRoom] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isMessagesLoading, setIsMessagesLoading] = useState(false);
  const [roomInfoOpen, setRoomInfoOpen] = useState(false);

  const [isCreateChatOpen, setIsCreateChatOpen] = useState(false);
  const [newChatNombre, setNewChatNombre] = useState('');
  const [newChatTipo, setNewChatTipo] = useState<ChatType>('GRUPAL');

  const [usersOptions, setUsersOptions] = useState<UserOption[]>([]);
  const [isUsersLoading, setIsUsersLoading] = useState(false);
  const [usersLoadError, setUsersLoadError] = useState<string | null>(null);
  const [newChatSelectedUserId, setNewChatSelectedUserId] = useState<string>('');
  const [newChatMembers, setNewChatMembers] = useState<UserOption[]>([]);

  const API_ORIGIN = 'https://praedial-noemi-hyperparasitic.ngrok-free.dev';
  const API_ROOT = `${API_ORIGIN}/api`;
  const API_CHATS = `${API_ROOT}/chats/`;
  const API_CHAT_MESSAGES = `${API_ROOT}/chat-mensajes/`;
  const API_USERS = `${API_ROOT}/usuarios/`;

  const getChatDetailUrls = (id: number): string[] => {
    // Some backends require trailing slash (Django), others don't.
    return [`${API_CHATS}${id}/`, `${API_CHATS}${id}`];
  };

  const extractMemberIdsFromChat = (chatLike: any): number[] => {
    if (!chatLike) return [];

    // Preferred shape
    const rawIds = chatLike.miembros_ids ?? chatLike.miembrosIds ?? chatLike.participantes_ids ?? chatLike.participants_ids;
    if (Array.isArray(rawIds)) {
      return rawIds
        .map((p: any) => (typeof p === 'string' ? Number(p) : p))
        .filter((p: any) => Number.isFinite(p as number)) as number[];
    }

    // Alternate shape: miembros / participantes arrays
    const rawMembers = chatLike.miembros ?? chatLike.participantes ?? chatLike.participants;
    if (Array.isArray(rawMembers)) {
      return rawMembers
        .map((m: any) => m?.id ?? m?.usuario_id ?? m?.user_id ?? m?.pk)
        .map((p: any) => (typeof p === 'string' ? Number(p) : p))
        .filter((p: any) => Number.isFinite(p as number)) as number[];
    }

    // Endpoint detail shape: miembros_detalle: [{ usuario_id, usuario: {...} }]
    const rawMembersDetail = chatLike.miembros_detalle;
    if (Array.isArray(rawMembersDetail)) {
      return rawMembersDetail
        .map((m: any) => m?.usuario_id ?? m?.usuario?.id)
        .map((p: any) => (typeof p === 'string' ? Number(p) : p))
        .filter((p: any) => Number.isFinite(p as number)) as number[];
    }

    return [];
  };

  const fetchChatDetail = async (id: number): Promise<Chat | null> => {
    for (const url of getChatDetailUrls(id)) {
      try {
        const res = await fetch(url, {
          method: 'GET',
          headers: getAuthHeaders(false)
        });
        if (res.ok) return (await res.json()) as Chat;
      } catch {
        // try next url
      }
    }

    console.warn('No se pudo cargar el detalle del chat (probados con y sin trailing slash).', { chatId: id });
    return null;
  };

  const fetchChatsList = async (url: string): Promise<Chat[] | null> => {
    try {
      const res = await fetch(url, {
        method: 'GET',
        headers: getAuthHeaders(false)
      });
      if (!res.ok) {
        return null;
      }
      const data = await res.json();
      const chats: Chat[] = Array.isArray(data) ? data : (data?.results ?? []);
      return Array.isArray(chats) ? chats : [];
    } catch {
      return null;
    }
  };

  const toAbsoluteUrl = (url?: string | null): string | null => {
    if (!url) return null;
    const raw = url.toString();
    if (!raw) return null;
    if (/^https?:\/\//i.test(raw)) return raw;
    const needsSlash = !raw.startsWith('/');
    return `${API_ORIGIN}${needsSlash ? '/' : ''}${raw}`;
  };

  const getMessageImageUrl = (m: Message): string | null => {
    const candidate = (m?.imagen_url ?? m?.imagen) as any;
    if (!candidate) return null;
    if (typeof candidate !== 'string') return null;
    return toAbsoluteUrl(candidate);
  };

  const resolveMembersFromIds = (ids: number[]): UserOption[] => {
    const unique = Array.from(new Set(ids.filter((n) => Number.isFinite(n))));
    return unique.map((id) => {
      const found = usersOptions.find((u) => u.id === id);
      return (
        found ||
        ({
          id,
          label: `Usuario ${id}`,
          role: 'other'
        } satisfies UserOption)
      );
    });
  };

  const closeEditChatModal = () => {
    setIsEditChatOpen(false);
    setEditChatId(null);
    setEditChatNombre('');
    setEditChatTipo('GRUPAL');
    setEditChatSelectedUserId('');
    setEditChatMembers([]);
  };

  // Format message for display
  const formatChatMessage = (m: Message): string => {
    if (!m) return '';
    if (typeof m === 'string') return m as any;
    
    const who = (m.remitente && (m.remitente.username || m.remitente.nombres || m.remitente.first_name)) || 'Anon';
    const when = m.fecha_envio ? new Date(m.fecha_envio).toLocaleString() : '';
    const text = (m.mensaje ?? '').toString();
    return when ? `[${when}] ${who}: ${text}` : `${who}: ${text}`;
  };

  const parseDateMs = (value?: string) => {
    if (!value) return 0;
    const ms = new Date(value).getTime();
    return Number.isFinite(ms) ? ms : 0;
  };

  const normalizeRole = (value: any): string => {
    return (value ?? '').toString().trim().toLowerCase();
  };

  const toAllowedRole = (user: UserApi): UserOption['role'] => {
    const roleRaw = normalizeRole(user?.rol ?? user?.role);
    if (roleRaw === 'admin' || roleRaw === 'administrador' || roleRaw === 'superadmin') return roleRaw as AllowedMemberRole;
    if (roleRaw === 'barbero' || roleRaw === 'barber') return roleRaw as AllowedMemberRole;
    return 'other';
  };

  const getUserLabel = (u: UserApi): string => {
    const nombres = (u?.nombres ?? u?.first_name ?? '').toString().trim();
    const apellidos = (u?.apellidos ?? u?.last_name ?? '').toString().trim();
    const full = `${nombres} ${apellidos}`.trim();
    return (
      full ||
      u?.username ||
      u?.correo ||
      u?.email ||
      (u?.id !== undefined && u?.id !== null ? `Usuario ${u.id}` : 'Usuario')
    ).toString();
  };

  const loadEligibleUsers = async () => {
    try {
      setIsUsersLoading(true);
      setUsersLoadError(null);

      const res = await fetch(API_USERS, {
        method: 'GET',
        headers: getAuthHeaders(false)
      });

      if (!res.ok) {
        console.error('GET usuarios falló', res.status, await res.text());
        setUsersOptions([]);
        setUsersLoadError('No se pudieron cargar los usuarios.');
        return;
      }

      const data = await res.json();
      const list: UserApi[] = Array.isArray(data) ? data : (data?.results ?? []);

      const options = list
        .map((raw) => {
          const idCandidate = raw?.id;
          const id = typeof idCandidate === 'string' ? Number(idCandidate) : idCandidate;
          if (!Number.isFinite(id)) return null;

          const role = toAllowedRole(raw);
          if (role === 'other') return null;

          const label = getUserLabel(raw);
          return { id: id as number, label, role } satisfies UserOption;
        })
        .filter(Boolean) as UserOption[];

      options.sort((a, b) => a.label.localeCompare(b.label));
      setUsersOptions(options);
    } catch (err) {
      console.error('Error cargando usuarios:', err);
      setUsersOptions([]);
      setUsersLoadError('No se pudieron cargar los usuarios.');
    } finally {
      setIsUsersLoading(false);
    }
  };

  // Load rooms (chats) from API
  const loadRoomsFromApi = async () => {
    try {
      setIsLoading(true);
      const baseChats = (await fetchChatsList(API_CHATS)) ?? [];

      // Some backends exclude inactive chats by default; for admins, try to fetch them explicitly.
      let mergedChats: Chat[] = [...baseChats];
      if (canManageRooms) {
        const inactiveCandidates = [
          `${API_CHATS}?esta_activo=false`,
          `${API_CHATS}?esta_activo=0`,
          `${API_CHATS}?include_inactive=true`
        ];

        for (const url of inactiveCandidates) {
          const maybe = await fetchChatsList(url);
          if (maybe && maybe.length > 0) {
            mergedChats = [...mergedChats, ...maybe];
            break;
          }
        }
      }

      const chatsById = new Map<number, Chat>();
      mergedChats.forEach((c) => {
        if (c && typeof c.id === 'number') chatsById.set(c.id, c);
      });

      const uniqueChats = Array.from(chatsById.values());
      const sortedChats = [...uniqueChats].sort((a, b) => parseDateMs(b.actualizado_en) - parseDateMs(a.actualizado_en));

      const newRooms: { [key: string]: Room } = {};
      sortedChats.forEach((chat) => {
        const id = String(chat.id);
        const displayName = (chat.nombre && chat.nombre.toString().trim()) || `Chat ${chat.id}`;
        const participants = extractMemberIdsFromChat(chat);

        const tipo = (chat?.tipo as ChatType) || 'GRUPAL';
        const rawActivo: any = (chat as any)?.esta_activo;
        const esta_activo = !(rawActivo === false || rawActivo === 'false' || rawActivo === 0 || rawActivo === '0');

        const description = [tipo, chat.es_grupal ? 'grupal' : undefined, esta_activo === false ? 'inactivo' : undefined]
          .filter(Boolean)
          .join(' · ');

        newRooms[id] = {
          id,
          name: displayName,
          description,
          participants,
          tipo,
          esta_activo,
          messages: []
        };
      });

      setRooms(newRooms);

      const firstRoom = Object.keys(newRooms)[0];
      if (firstRoom) setCurrentRoom((prev) => prev ?? firstRoom);
    } catch (err) {
      console.error('Error cargando chats:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const openEditChatModal = async () => {
    if (!canManageRooms) {
      alert('No tienes permisos para editar salas.');
      return;
    }
    if (!currentRoomData) return;

    const idNum = Number(currentRoomData.id);
    if (!Number.isFinite(idNum)) {
      alert('Chat inválido.');
      return;
    }

    if (usersOptions.length === 0 && !isUsersLoading) {
      await loadEligibleUsers();
    }

    // Prefer chat detail endpoint for source-of-truth members
    const chatDetail = await fetchChatDetail(idNum);

    const detailMemberIds = extractMemberIdsFromChat(chatDetail);
    const membersFromDetail = detailMemberIds.length > 0 ? detailMemberIds : (currentRoomData.participants || []);

    const nombreFromDetail = (chatDetail?.nombre ?? '').toString().trim();
    const tipoFromDetail = (chatDetail?.tipo as ChatType) || currentRoomData.tipo || 'GRUPAL';

    setEditChatId(idNum);
    setEditChatNombre(nombreFromDetail || currentRoomData.name || '');
    setEditChatTipo(tipoFromDetail);
    setEditChatSelectedUserId('');
    setEditChatMembers(resolveMembersFromIds(membersFromDetail));
    setIsEditChatOpen(true);
  };

  const addEditMemberById = (id: number) => {
    setEditChatMembers((prev) => {
      if (prev.some((m) => m.id === id)) return prev;
      const found = usersOptions.find((u) => u.id === id);
      if (!found) return prev;
      return [...prev, found];
    });
  };

  const removeEditMemberById = (id: number) => {
    setEditChatMembers((prev) => prev.filter((m) => m.id !== id));
  };

  const submitEditChat = async (esta_activo: boolean) => {
    if (!editChatId) return;

    const miembros_ids = editChatMembers
      .map((m) => m.id)
      .filter((n) => Number.isFinite(n));

    if (miembros_ids.length === 0) {
      alert('Debes indicar al menos 1 miembro_id válido.');
      return;
    }

    try {
      const res = await fetch(getChatDetailUrls(editChatId)[0], {
        method: 'PUT',
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          id: editChatId,
          nombre: editChatNombre,
          tipo: editChatTipo,
          esta_activo,
          miembros_ids
        })
      });

      if (!res.ok) {
        console.error('PUT chats falló', res.status, await res.text());
        alert('No se pudo actualizar el chat.');
        return;
      }

      closeEditChatModal();
      await loadRoomsFromApi();
    } catch (err) {
      console.error('Error actualizando chat:', err);
      alert('Error de red al actualizar el chat.');
    }
  };

  const archiveCurrentChat = async () => {
    if (!canManageRooms) {
      alert('No tienes permisos para archivar salas.');
      return;
    }
    if (!currentRoomData) return;

    const idNum = Number(currentRoomData.id);
    if (!Number.isFinite(idNum)) {
      alert('Chat inválido.');
      return;
    }

    const ok = window.confirm('¿Deseas archivar/inhabilitar este chat?');
    if (!ok) return;

    const miembros_ids = (currentRoomData.participants || []).filter((n) => Number.isFinite(n));
    const tipo = currentRoomData.tipo || 'GRUPAL';

    try {
      const res = await fetch(getChatDetailUrls(idNum)[0], {
        method: 'PUT',
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          id: idNum,
          nombre: currentRoomData.name || `Chat ${idNum}`,
          tipo,
          esta_activo: false,
          miembros_ids
        })
      });

      if (!res.ok) {
        console.error('PUT chats (archivar) falló', res.status, await res.text());
        alert('No se pudo archivar el chat.');
        return;
      }

      await loadRoomsFromApi();
    } catch (err) {
      console.error('Error archivando chat:', err);
      alert('Error de red al archivar el chat.');
    }
  };

  const reactivateCurrentChat = async () => {
    if (!canManageRooms) {
      alert('No tienes permisos para reactivar salas.');
      return;
    }
    if (!currentRoomData) return;

    const idNum = Number(currentRoomData.id);
    if (!Number.isFinite(idNum)) {
      alert('Chat inválido.');
      return;
    }

    const ok = window.confirm('¿Deseas reactivar este chat?');
    if (!ok) return;

    const miembros_ids = (currentRoomData.participants || []).filter((n) => Number.isFinite(n));
    const tipo = currentRoomData.tipo || 'GRUPAL';

    try {
      const res = await fetch(getChatDetailUrls(idNum)[0], {
        method: 'PUT',
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          id: idNum,
          nombre: currentRoomData.name || `Chat ${idNum}`,
          tipo,
          esta_activo: true,
          miembros_ids
        })
      });

      if (!res.ok) {
        console.error('PUT chats (reactivar) falló', res.status, await res.text());
        alert('No se pudo reactivar el chat.');
        return;
      }

      await loadRoomsFromApi();
    } catch (err) {
      console.error('Error reactivando chat:', err);
      alert('Error de red al reactivar el chat.');
    }
  };

  // Load messages for current chat
  const loadMessagesForRoom = async (roomId: string) => {
    if (!roomId) return;

    try {
      setIsMessagesLoading(true);
      const res = await fetch(`${API_CHAT_MESSAGES}?chat_id=${encodeURIComponent(roomId)}`, {
        method: 'GET',
        headers: getAuthHeaders(false)
      });

      if (!res.ok) {
        console.error('GET chat-mensajes falló', res.status, await res.text());
        return;
      }

      const data = await res.json();
      const list: Message[] = Array.isArray(data) ? data : (data?.results ?? []);
      const roomIdNum = Number(roomId);

      // Some backends may ignore the query param; filter defensively.
      const filtered = Number.isFinite(roomIdNum)
        ? list.filter((m) => {
            const idCandidate = (m?.chat_id ?? m?.chat) as any;
            const idAsNumber = typeof idCandidate === 'string' ? Number(idCandidate) : idCandidate;
            return Number.isFinite(idAsNumber) && Number(idAsNumber) === roomIdNum;
          })
        : list;

      setRooms((prev) => {
        if (!prev[roomId]) return prev;
        return {
          ...prev,
          [roomId]: {
            ...prev[roomId],
            messages: filtered
          }
        };
      });
    } catch (err) {
      console.error('Error cargando mensajes del chat:', err);
    } finally {
      setIsMessagesLoading(false);
    }
  };

  // Send message
  const sendMessage = async () => {
    const text = messageInput.trim();
    if (!currentRoom) return;
    if (!text && !attachedImageFile) return;

    const chatIdNumber = Number(currentRoom);
    if (!Number.isFinite(chatIdNumber)) {
      alert('Chat inválido. Selecciona una sala nuevamente.');
      return;
    }

    try {
      const res = attachedImageFile
        ? await fetch(API_CHAT_MESSAGES, {
            method: 'POST',
            headers: getAuthHeaders(false),
            body: (() => {
              const form = new FormData();
              form.append('chat_id', String(chatIdNumber));
              form.append('mensaje', text);
              form.append('imagen', attachedImageFile);
              return form;
            })()
          })
        : await fetch(API_CHAT_MESSAGES, {
            method: 'POST',
            headers: getAuthHeaders(true),
            body: JSON.stringify({
              chat_id: chatIdNumber,
              mensaje: text,
              imagen: null
            })
          });

      if (!res.ok) {
        console.error('Error al enviar mensaje', res.status, await res.text());
        alert('No se pudo enviar el mensaje. Intenta de nuevo.');
        return;
      }

      let data;
      try { 
        data = await res.json(); 
      } catch (e) { 
        data = null; 
      }

      if (data && data.id && data.mensaje) {
        // API returned the created message
        setRooms((prev) => {
          const updatedRooms = { ...prev };
          if (!updatedRooms[currentRoom]) {
            updatedRooms[currentRoom] = { id: currentRoom, name: currentRoom, messages: [] };
          }
          updatedRooms[currentRoom] = {
            ...updatedRooms[currentRoom],
            messages: [...updatedRooms[currentRoom].messages, data]
          };
          return updatedRooms;
        });
      } else {
        // Fallback: reload messages for the chat (backend may not return the created message)
        await loadMessagesForRoom(currentRoom);
      }

      setMessageInput('');
      setAttachedImageFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      console.error('Fallo en fetch POST:', err);
      alert('Error de red al enviar el mensaje.');
    }
  };

  const openCreateChatModal = () => {
    if (!canManageRooms) {
      alert('No tienes permisos para crear nuevas salas.');
      return;
    }

    setNewChatNombre('');
    setNewChatTipo('GRUPAL');
    setNewChatSelectedUserId('');

    if (currentUserId) {
      setNewChatMembers([{ id: currentUserId, label: 'Yo', role: 'admin' }]);
    } else {
      setNewChatMembers([]);
    }

    setIsCreateChatOpen(true);
  };

  const closeCreateChatModal = () => {
    setIsCreateChatOpen(false);
  };

  useEffect(() => {
    if (!isCreateChatOpen) return;
    loadEligibleUsers();
  }, [isCreateChatOpen]);

  const addMemberById = (id: number) => {
    setNewChatMembers((prev) => {
      if (prev.some((m) => m.id === id)) return prev;
      const found = usersOptions.find((u) => u.id === id);
      if (!found) return prev;
      return [...prev, found];
    });
  };

  const removeMemberById = (id: number) => {
    setNewChatMembers((prev) => prev.filter((m) => m.id !== id));
  };

  const submitCreateChat = async () => {
    const miembros_ids = newChatMembers
      .map((m) => m.id)
      .filter((n) => Number.isFinite(n));

    if (miembros_ids.length === 0) {
      alert('Debes indicar al menos 1 miembro_id válido.');
      return;
    }

    try {
      const res = await fetch(API_CHATS, {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          nombre: newChatNombre.trim(),
          tipo: newChatTipo,
          esta_activo: true,
          miembros_ids
        })
      });

      if (!res.ok) {
        console.error('POST chats falló', res.status, await res.text());
        alert('No se pudo crear el chat.');
        return;
      }

      let created: Chat | null = null;
      try {
        created = (await res.json()) as Chat;
      } catch {
        created = null;
      }

      closeCreateChatModal();

      // Refresh rooms from API (source of truth)
      await loadRoomsFromApi();

      if (created?.id !== undefined && created?.id !== null) {
        setCurrentRoom(String(created.id));
      }
    } catch (err) {
      console.error('Error creando chat:', err);
      alert('Error de red al crear el chat.');
    }
  };

  // Extract image URLs from messages
  const extractImageUrlsFromMessages = (msgs: Message[]): string[] => {
    const urls: string[] = [];
    const seen = new Set<string>();
    const regex = /(https?:\/\/(?:www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.(?:png|jpg|jpeg|gif|webp)(?:\?[^\s]*)?)/gi;

    const pushUnique = (raw: string | null | undefined) => {
      if (!raw) return;
      const normalized = toAbsoluteUrl(raw);
      if (!normalized) return;
      if (seen.has(normalized)) return;
      seen.add(normalized);
      urls.push(normalized);
    };

    msgs.forEach((m) => {
      if (m?.imagen && typeof m.imagen === 'string') {
        pushUnique(m.imagen);
      }
      if (m?.imagen_url && typeof m.imagen_url === 'string') {
        pushUnique(m.imagen_url);
      }
      const match = formatChatMessage(m).match(regex);
      if (match) {
        match.forEach((u) => pushUnique(u));
      }
    });

    return urls;
  };

  // Initialize on component mount
  useEffect(() => {
    loadRoomsFromApi();
  }, []);

  useEffect(() => {
    if (!currentRoom) return;
    loadMessagesForRoom(currentRoom);
    // Close room info when switching chats
    setRoomInfoOpen(false);
  }, [currentRoom]);

  const currentRoomData = currentRoom ? rooms[currentRoom] : null;
  const currentMessages = currentRoomData?.messages || [];
  const isCurrentChatArchived = currentRoomData?.esta_activo === false;
  const sortedMessages = [...currentMessages].sort((a, b) => {
    const aMs = a?.fecha_envio ? new Date(a.fecha_envio).getTime() : 0;
    const bMs = b?.fecha_envio ? new Date(b.fecha_envio).getTime() : 0;
    const aTime = Number.isFinite(aMs) ? aMs : 0;
    const bTime = Number.isFinite(bMs) ? bMs : 0;
    return aTime - bTime;
  });

  return (
    <div className="messages-content">
      <div className="messages-layout">
          {/* Rooms List */}
          <aside className="rooms-list" aria-label="Salas de chat">
            <div className="rooms-header">
              <h2>Salas</h2>
              {canManageRooms && (
                <button onClick={openCreateChatModal} title="Nuevo chat">+</button>
              )}
            </div>
            {(() => {
              const ids = Object.keys(rooms);
              const activeIds = ids.filter((id) => rooms[id]?.esta_activo !== false);
              const archivedIds = canManageRooms ? ids.filter((id) => rooms[id]?.esta_activo === false) : [];

              return (
                <>
                  <ul>
                    {activeIds.map((roomId) => {
                      const room = rooms[roomId];
                      return (
                        <li
                          key={roomId}
                          className={`room-item ${currentRoom === roomId ? 'active' : ''}`}
                          onClick={() => setCurrentRoom(roomId)}
                          style={{ cursor: 'pointer' }}
                        >
                          <span>{room.name}</span>
                          <small>({room.messages.length})</small>
                        </li>
                      );
                    })}
                  </ul>

                  {archivedIds.length > 0 && (
                    <>
                      <div className="rooms-archived-separator" aria-hidden="true" />
                      <div className="rooms-archived-title">Archivados</div>
                      <ul className="rooms-archived-list">
                        {archivedIds.map((roomId) => {
                          const room = rooms[roomId];
                          return (
                            <li
                              key={roomId}
                              className={`room-item archived ${currentRoom === roomId ? 'active' : ''}`}
                              onClick={() => setCurrentRoom(roomId)}
                              style={{ cursor: 'pointer' }}
                              title="Chat archivado"
                            >
                              <span>{room.name}</span>
                              <small>({room.messages.length})</small>
                            </li>
                          );
                        })}
                      </ul>
                    </>
                  )}
                </>
              );
            })()}
          </aside>

          {/* Chat Panel */}
          <section className="chat-panel">
            {/* Chat Header */}
            <header className="chat-header">
              <h2>{currentRoomData ? currentRoomData.name : 'Selecciona una sala'}</h2>
              <div className="chat-header-actions">
                <button 
                  className="info-btn" 
                  title="Información de la sala"
                  onClick={() => setRoomInfoOpen(!roomInfoOpen)}
                >
                  <i className="fas fa-info-circle"></i>
                </button>
              </div>

              {/* Room Info Panel */}
              {roomInfoOpen && currentRoomData && (
                <div className={`room-info-panel ${roomInfoOpen ? 'open' : ''}`} aria-hidden="false">
                  <div className="room-info-content">
                    <h3>{currentRoomData.name}</h3>
                    <p>{currentRoomData.description || 'Sin descripción disponible.'}</p>

                    {canManageRooms && (
                      <div className="room-info-actions">
                        <button type="button" className="room-info-btn" onClick={openEditChatModal}>
                          Editar chat
                        </button>
                        {currentRoomData.esta_activo === false ? (
                          <button type="button" className="room-info-btn" onClick={reactivateCurrentChat}>
                            Reactivar
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="room-info-btn danger"
                            onClick={archiveCurrentChat}
                            title="Archivar/inhabilitar chat"
                          >
                            Archivar
                          </button>
                        )}
                      </div>
                    )}

                    <div className="room-files">
                      <div className="room-files-title">Archivos</div>
                      <div className="info-images">
                        {extractImageUrlsFromMessages(currentMessages).length === 0 ? (
                          <small>No hay imágenes en esta sala.</small>
                        ) : (
                          extractImageUrlsFromMessages(currentMessages).map((url, index) => (
                            <img 
                              key={index} 
                              src={url} 
                              alt={`Imagen ${index + 1}`}
                              style={{ 
                                width: '72px', 
                                height: '72px', 
                                objectFit: 'cover',
                                borderRadius: '0.5rem',
                                border: '1px solid #e6e9ef',
                                margin: '0'
                              }} 
                            />
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </header>

            {/* Messages Area */}
            <main className="messages-area" aria-live="polite">
              {isLoading ? (
                <p className="loading">Cargando mensajes...</p>
              ) : isMessagesLoading ? (
                <p className="loading">Cargando mensajes del chat...</p>
              ) : !currentRoom ? (
                <p className="empty-state">Selecciona una sala a la izquierda para ver los mensajes.</p>
              ) : currentMessages.length === 0 ? (
                <p className="empty-state">No hay mensajes en esta sala.</p>
              ) : (
                sortedMessages.map((msg, index) => (
                  (() => {
                    const { isMe, name, imageUrl, initial } = getAvatarData(msg);
                    const msgImageUrl = getMessageImageUrl(msg);
                    return (
                      <div key={index} className={`message-row ${isMe ? 'me' : 'them'}`}>
                        {imageUrl ? (
                          <img
                            className="message-avatar"
                            src={imageUrl}
                            alt={name ? `Avatar de ${name}` : 'Avatar'}
                            loading="lazy"
                          />
                        ) : (
                          <div className="message-avatar-fallback" aria-hidden="true">
                            {initial}
                          </div>
                        )}

                        <div className={`message ${isMe ? 'me' : 'them'}`}>
                          <div>{formatChatMessage(msg)}</div>
                          {msgImageUrl && (
                            <img
                              className="message-image"
                              src={msgImageUrl}
                              alt="Imagen adjunta"
                              loading="lazy"
                            />
                          )}
                        </div>
                      </div>
                    );
                  })()
                ))
              )}
            </main>

            {/* Send Form */}
            <form 
              className="send-form" 
              onSubmit={(e) => {
                e.preventDefault();
                if (!isCurrentChatArchived) sendMessage();
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const file = e.target.files && e.target.files[0] ? e.target.files[0] : null;
                  setAttachedImageFile(file);
                }}
              />

              <input 
                type="text" 
                placeholder={isCurrentChatArchived ? 'Chat archivado (no puedes enviar mensajes)' : 'Escribe un mensaje...'}
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                autoComplete="off"
                disabled={isCurrentChatArchived}
              />

              <button
                type="button"
                className={`attach-btn ${attachedImageFile ? 'has-file' : ''}`}
                title="Adjuntar imagen"
                onClick={() => fileInputRef.current?.click()}
                disabled={isCurrentChatArchived}
              >
                <i className="fas fa-paperclip"></i>
              </button>

              <button type="submit" disabled={isCurrentChatArchived}>Enviar</button>
            </form>
          </section>
        </div>

      {isCreateChatOpen && (
        <div
          className="chat-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Crear nuevo chat"
          onClick={(e) => {
            // Close only if clicking the backdrop
            if (e.target === e.currentTarget) closeCreateChatModal();
          }}
        >
          <div className="chat-modal">
            <div className="chat-modal-header">
              <h3>Crear nuevo chat</h3>
              <button type="button" className="chat-modal-close" onClick={closeCreateChatModal} aria-label="Cerrar">×</button>
            </div>

            <div className="chat-modal-body">
              <label className="chat-modal-field">
                <span>Nombre</span>
                <input
                  type="text"
                  value={newChatNombre}
                  onChange={(e) => setNewChatNombre(e.target.value)}
                  maxLength={150}
                  placeholder="(opcional)"
                  autoFocus
                />
              </label>

              <label className="chat-modal-field">
                <span>Tipo</span>
                <select value={newChatTipo} onChange={(e) => setNewChatTipo(e.target.value as ChatType)}>
                  <option value="GRUPAL">GRUPAL</option>
                  <option value="DIRECTO">DIRECTO</option>
                  <option value="FORO">FORO</option>
                </select>
              </label>

              <label className="chat-modal-field">
                <span>Miembros</span>
                <div className="chat-modal-members-row">
                  <select
                    value={newChatSelectedUserId}
                    onChange={(e) => {
                      const value = e.target.value;
                      setNewChatSelectedUserId(value);
                      const id = Number(value);
                      if (Number.isFinite(id)) {
                        addMemberById(id);
                        setNewChatSelectedUserId('');
                      }
                    }}
                    disabled={isUsersLoading}
                  >
                    <option value="">{isUsersLoading ? 'Cargando usuarios…' : 'Selecciona un usuario'}</option>
                    {usersOptions.map((u) => (
                      <option key={u.id} value={String(u.id)}>
                        {u.label} ({u.role})
                      </option>
                    ))}
                  </select>
                </div>

                {usersLoadError && <small className="chat-modal-hint error">{usersLoadError}</small>}
                {!usersLoadError && (
                  <small className="chat-modal-hint">Selecciona barberos o admins y puedes quitarlos abajo.</small>
                )}

                <div className="chat-modal-members-list">
                  {newChatMembers.length === 0 ? (
                    <div className="chat-member-empty">No hay miembros seleccionados.</div>
                  ) : (
                    newChatMembers.map((m) => (
                      <div key={m.id} className="chat-member-item">
                        <div className="chat-member-label">{m.label}</div>
                        <div className="chat-member-actions">
                          <button
                            type="button"
                            className="chat-member-remove"
                            onClick={() => removeMemberById(m.id)}
                            title="Quitar"
                          >
                            Quitar
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </label>
            </div>

            <div className="chat-modal-footer">
              <button type="button" className="chat-modal-secondary" onClick={closeCreateChatModal}>
                Cancelar
              </button>
              <button
                type="button"
                className="chat-modal-primary"
                onClick={submitCreateChat}
              >
                Crear
              </button>
            </div>
          </div>
        </div>
      )}

      {isEditChatOpen && (
        <div
          className="chat-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Editar chat"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeEditChatModal();
          }}
        >
          <div className="chat-modal">
            <div className="chat-modal-header">
              <h3>Editar chat</h3>
              <button type="button" className="chat-modal-close" onClick={closeEditChatModal} aria-label="Cerrar">×</button>
            </div>

            <div className="chat-modal-body">
              <label className="chat-modal-field">
                <span>Nombre</span>
                <input
                  type="text"
                  value={editChatNombre}
                  onChange={(e) => setEditChatNombre(e.target.value)}
                  maxLength={150}
                  placeholder="(opcional)"
                  autoFocus
                />
              </label>

              <label className="chat-modal-field">
                <span>Tipo</span>
                <select value={editChatTipo} onChange={(e) => setEditChatTipo(e.target.value as ChatType)}>
                  <option value="GRUPAL">GRUPAL</option>
                  <option value="DIRECTO">DIRECTO</option>
                  <option value="FORO">FORO</option>
                </select>
              </label>

              <label className="chat-modal-field">
                <span>Miembros</span>
                <div className="chat-modal-members-row">
                  <select
                    value={editChatSelectedUserId}
                    onChange={(e) => {
                      const value = e.target.value;
                      setEditChatSelectedUserId(value);
                      const id = Number(value);
                      if (Number.isFinite(id)) {
                        addEditMemberById(id);
                        setEditChatSelectedUserId('');
                      }
                    }}
                    disabled={isUsersLoading}
                  >
                    <option value="">{isUsersLoading ? 'Cargando usuarios…' : 'Selecciona un usuario'}</option>
                    {usersOptions.map((u) => (
                      <option key={u.id} value={String(u.id)}>
                        {u.label} ({u.role})
                      </option>
                    ))}
                  </select>
                </div>

                {usersLoadError && <small className="chat-modal-hint error">{usersLoadError}</small>}

                <div className="chat-modal-members-list">
                  {editChatMembers.length === 0 ? (
                    <div className="chat-member-empty">No hay miembros seleccionados.</div>
                  ) : (
                    editChatMembers.map((m) => (
                      <div key={m.id} className="chat-member-item">
                        <div className="chat-member-label">{m.label}</div>
                        <div className="chat-member-actions">
                          <button
                            type="button"
                            className="chat-member-remove"
                            onClick={() => removeEditMemberById(m.id)}
                            title="Quitar"
                          >
                            Quitar
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </label>
            </div>

            <div className="chat-modal-footer">
              <button type="button" className="chat-modal-secondary" onClick={closeEditChatModal}>
                Cancelar
              </button>
              <button type="button" className="chat-modal-primary" onClick={() => submitEditChat(true)}>
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
  );
};

export default Messages;