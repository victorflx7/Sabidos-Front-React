// pages/Agenda/AgendaPage.jsx
import React, { useState, useEffect } from "react";
import {
  FileText,
  MapPin,
  Pencil,
  Trash2,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
} from "lucide-react";
import { useAuth } from "../../context/AuthContexts";
import { EventoApi } from "../../services/EventoApi.js";
import { demoStorage } from "../../services/demoStorage";

const AgendaPage = () => {
  const { currentUser, backendUser, isDemo } = useAuth();
  const effectiveUid =
    currentUser?.uid ||
    backendUser?.firebaseUid ||
    backendUser?.uid ||
    (isDemo ? "demo-user" : null);

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [modalVisible, setModalVisible] = useState(false);
  const [eventTitle, setEventTitle] = useState("");
  const [eventDescription, setEventDescription] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [eventTime, setEventTime] = useState("00:00");
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [editingEvent, setEditingEvent] = useState(null);
  const [editModalVisible, setEditModalVisible] = useState(false);

  // 🔄 Carregar eventos do usuário
  useEffect(() => {
    if (effectiveUid) {
      loadUserEvents();
    }
  }, [effectiveUid, isDemo]);

  const loadUserEvents = async () => {
    if (!effectiveUid) return;

    setLoading(true);
    setError("");
    try {
      if (isDemo) {
        const state = demoStorage.getState();
        const mapped = (state.eventos || []).map((ev) => ({
          id: ev.id,
          titleEvent: ev.titleEvent || ev.titulo || "Evento",
          dataEvento: ev.dataEvento || new Date().toISOString(),
          descriptionEvent: ev.descriptionEvent || ev.tag || "",
          localEvento: ev.localEvento || "",
          createdAt: ev.createdAt || new Date().toISOString(),
        }));
        setEvents(mapped);
        setLoading(false);
        return;
      }

      const result = await EventoApi.getUserEventos(effectiveUid);
      if (result.success) {
        setEvents(result.data);
      } else {
        setError("Erro ao carregar eventos");
      }
    } catch (err) {
      console.error("Erro ao carregar eventos:", err);
      setError("Falha ao carregar eventos");
    } finally {
      setLoading(false);
    }
  };

  const renderCalendar = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();

    const days = [];

    for (let i = 0; i < firstDay; i++) {
      days.push(
        <div key={`empty-${i}`} className="aspect-square bg-transparent"></div>
      );
    }

    for (let i = 1; i <= lastDate; i++) {
      const fullDate = new Date(year, month, i);
      const dateString = fullDate.toISOString().split("T")[0];

      const today = new Date();
      const isToday = fullDate.toDateString() === today.toDateString();

      const isSelected =
        selectedDate && fullDate.toDateString() === selectedDate.toDateString();

      const hasEvent = events.some((event) => {
        const eventDate = new Date(event.dataEvento);
        return eventDate.toDateString() === fullDate.toDateString();
      });

      const dayEvents = events.filter((event) => {
        const eventDate = new Date(event.dataEvento);
        return eventDate.toDateString() === fullDate.toDateString();
      });

      days.push(
        <div
          key={dateString}
          className={`aspect-square flex items-center justify-center cursor-pointer rounded-lg text-white text-lg font-medium transition-all duration-200 ${
            isSelected
              ? "bg-[#FBCB4E] text-[#292535] scale-105"
              : isToday
              ? "bg-[#3B2868] border-2 border-[#FBCB4E]"
              : hasEvent
              ? "bg-white/10 border-2 border-[#FBCB4E]"
              : "bg-white/5 hover:bg-white/10"
          }`}
          onClick={() => handleDayClick(fullDate)}
          title={
            dayEvents.length > 0
              ? `${dayEvents.length} evento(s):\n\n${dayEvents
                  .map(
                    (e) =>
                      `• ${e.titleEvent}${
                        e.localEvento ? `\n  Local: ${e.localEvento}` : ""
                      }`
                  )
                  .join("\n\n")}`
              : `Clique para adicionar evento`
          }
        >
          {i}
          {hasEvent && !isSelected && (
            <div className="relative left-1 bottom-3 w-2 h-2 bg-[#FBCB4E] rounded-full"></div>
          )}
          {isToday && !isSelected && (
            <div className="absolute top-1 right-1 w-2 h-2 bg-[#FBCB4E] rounded-full"></div>
          )}
        </div>
      );
    }

    return days;
  };

  const handleDayClick = (date) => {
    setSelectedDate(date);
    console.log("Data selecionada:", date.toLocaleDateString("pt-BR"));
  };

  const handleAddButtonClick = () => {
    if (!selectedDate) {
      setSelectedDate(new Date());
    }
    setModalVisible(true);
  };

  const handlePrevMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1)
    );
    setSelectedDate(null);
  };

  const handleNextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)
    );
    setSelectedDate(null);
  };

  const getFullDateTime = () => {
    if (!selectedDate) return new Date();
    const [hours, minutes] = eventTime.split(":").map(Number);
    const fullDate = new Date(selectedDate);
    fullDate.setHours(hours, minutes, 0, 0);
    return fullDate;
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!effectiveUid) {
      setError("Usuário não autenticado");
      return;
    }

    if (!eventTitle) {
      setError("Título é obrigatório");
      return;
    }

    try {
      setError("");
      const fullDateTime = getFullDateTime();

      if (isDemo) {
        demoStorage.addEvento({
          titleEvent: eventTitle,
          titulo: eventTitle,
          dataEvento: fullDateTime.toISOString(),
          descriptionEvent: eventDescription || "",
          localEvento: eventLocation || "",
          createdAt: new Date().toISOString(),
        });
        setModalVisible(false);
        setEventTitle("");
        setEventDescription("");
        setEventLocation("");
        setEventTime("00:00");
        await loadUserEvents();
        return;
      }

      const eventoData = {
        TitleEvent: eventTitle,
        DataEvento: fullDateTime.toISOString(),
        DescriptionEvent: eventDescription || null,
        LocalEvento: eventLocation || null,
      };

      const result = await EventoApi.createEvento(eventoData, effectiveUid);

      if (result.success) {
        setModalVisible(false);
        setEventTitle("");
        setEventDescription("");
        setEventLocation("");
        setEventTime("00:00");
        await loadUserEvents();
      } else {
        setError("Erro ao criar evento");
      }
    } catch (err) {
      console.error("Erro ao salvar evento:", err);
      setError(err.message || "Erro ao salvar evento");
    }
  };

  const handleEditClick = (event) => {
    setEditingEvent(event);
    setEventTitle(event.titleEvent);
    setEventDescription(event.descriptionEvent || "");
    setEventLocation(event.localEvento || "");
    setEventTime(new Date(event.dataEvento).toTimeString().slice(0, 5));
    setSelectedDate(new Date(event.dataEvento));
    setEditModalVisible(true);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();

    if (!effectiveUid || !editingEvent) return;

    try {
      const fullDateTime = getFullDateTime();

      if (isDemo) {
        const state = demoStorage.getState();
        const updated = (state.eventos || []).map((ev) =>
          ev.id === editingEvent.id
            ? {
                ...ev,
                titleEvent: eventTitle,
                titulo: eventTitle,
                dataEvento: fullDateTime.toISOString(),
                descriptionEvent: eventDescription || "",
                localEvento: eventLocation || "",
              }
            : ev
        );
        localStorage.setItem(
          "sabidos_demo_state_v1",
          JSON.stringify({ ...state, eventos: updated })
        );
        setEditModalVisible(false);
        setEditingEvent(null);
        setEventTitle("");
        setEventDescription("");
        setEventLocation("");
        setEventTime("00:00");
        await loadUserEvents();
        return;
      }

      const eventoData = {
        TitleEvent: eventTitle,
        DataEvento: fullDateTime.toISOString(),
        DescriptionEvent: eventDescription || null,
        LocalEvento: eventLocation || null,
      };

      const result = await EventoApi.updateEvento(
        editingEvent.id,
        eventoData,
        effectiveUid
      );

      if (result.success) {
        setEditModalVisible(false);
        setEditingEvent(null);
        setEventTitle("");
        setEventDescription("");
        setEventLocation("");
        setEventTime("00:00");
        await loadUserEvents();
      }
    } catch (err) {
      console.error("Erro ao editar evento:", err);
      setError(err.message || "Erro ao editar evento");
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (
      !effectiveUid ||
      !window.confirm("Tem certeza que deseja excluir este evento?")
    ) {
      return;
    }

    try {
      if (isDemo) {
        demoStorage.deleteEvento(eventId);
        await loadUserEvents();
        return;
      }

      const result = await EventoApi.deleteEvento(eventId, effectiveUid);
      if (result.success) {
        await loadUserEvents();
      } else {
        setError("Erro ao excluir evento");
      }
    } catch (err) {
      console.error("Erro ao excluir evento:", err);
      setError("Erro ao excluir evento");
    }
  };

  const handleCancelEdit = () => {
    setEditModalVisible(false);
    setEditingEvent(null);
    setEventTitle("");
    setEventDescription("");
    setEventLocation("");
    setEventTime("00:00");
    setSelectedDate(new Date());
  };

  const formatEventDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDateForDisplay = (date) => {
    if (!date) return "Selecione uma data";
    return date.toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const generateTimeOptions = () => {
    const times = [];
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += 15) {
        const timeString = `${hour.toString().padStart(2, "0")}:${minute
          .toString()
          .padStart(2, "0")}`;
        times.push(
          <option key={timeString} value={timeString}>
            {timeString}
          </option>
        );
      }
    }
    return times;
  };

  return (
    <div className="flex justify-center items-center min-h-[calc(100vh-72px)] lg:h-[calc(100vh-72px)] lg:overflow-hidden w-full bg-[#0A0819]">
      <main className="flex flex-col lg:flex-row justify-center items-stretch h-full p-3 sm:p-4 lg:p-5 gap-5 w-full max-w-7xl mx-auto">
        {/* CALENDÁRIO */}
        <div className="w-full max-w-sm sm:max-w-md lg:w-[410px] shrink-0 mx-auto lg:mx-0 bg-[#292535] border border-[#7763B3]/25 rounded-3xl shadow-xl overflow-hidden p-5 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center py-1 mb-2">
              <button
                onClick={handlePrevMonth}
                aria-label="Mês anterior"
                className="bg-[#1a1a2e] border border-white/10 cursor-pointer p-2 rounded-xl text-[#FBCB4E] transition-all duration-200 hover:bg-[#FBCB4E]/20"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <span className="text-[#FBCB4E] text-lg flex items-baseline gap-2">
                <span className="text-xl font-bold capitalize">
                  {currentDate.toLocaleDateString("pt-BR", { month: "long" })}
                </span>
                <span className="text-base opacity-80">
                  {currentDate.getFullYear()}
                </span>
              </span>

              <button
                onClick={handleNextMonth}
                aria-label="Próximo mês"
                className="bg-[#1a1a2e] border border-white/10 cursor-pointer p-2 rounded-xl text-[#FBCB4E] transition-all duration-200 hover:bg-[#FBCB4E]/20"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 text-center mb-1">
              {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map(
                (day, index) => (
                  <div
                    key={day}
                    className={`font-semibold p-1 text-xs uppercase ${
                      index === 0 ? "text-red-500" : "text-[#FBCB4E]"
                    }`}
                  >
                    {day}
                  </div>
                )
              )}
            </div>

            <div className="grid grid-cols-7 gap-1.5">{renderCalendar()}</div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3 pt-3 border-t border-white/10">
            {selectedDate ? (
              <div className="flex-1 min-w-0 p-2.5 bg-[#1a1a2e] rounded-lg border-l-4 border-[#FBCB4E]">
                <p className="text-[11px] text-[#FBCB4E]">Data selecionada:</p>
                <p className="text-xs text-white font-semibold truncate capitalize">
                  {formatDateForDisplay(selectedDate)}
                </p>
              </div>
            ) : (
              <p className="text-xs text-gray-400">Selecione uma data</p>
            )}

            <button
              className="w-12 h-12 shrink-0 rounded-2xl border-none bg-[#FBCB4E] text-[#292535] cursor-pointer transition-all duration-200 flex items-center justify-center shadow-lg hover:bg-[#ffd86e] hover:scale-105 hover:shadow-xl"
              onClick={handleAddButtonClick}
              title="Adicionar evento na data selecionada"
              aria-label="Adicionar evento"
            >
              <Plus className="w-6 h-6 stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* LISTA DE EVENTOS */}
        <div className="flex-1 w-full max-w-sm sm:max-w-md lg:max-w-none mx-auto lg:mx-0 p-5 rounded-3xl border border-[#7763B3]/25 bg-[#292535] shadow-xl flex flex-col min-h-0 overflow-hidden">
          <div className="flex justify-between items-center mb-4 pb-2 border-b-2 border-[#FBCB4E] shrink-0">
            <h3 className="text-xl font-semibold text-[#FBCB4E] m-0">
              Meus Eventos
            </h3>
            <span className="text-sm text-gray-400">
              {events.length} evento(s)
            </span>
          </div>

          {error && (
            <div className="mb-3 p-3 bg-red-500/20 border border-red-500 rounded-lg text-red-300 text-sm shrink-0">
              {error}
            </div>
          )}

          <div className="flex-1 overflow-y-auto scrollbar-custom pr-1">

          {loading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#FBCB4E]"></div>
              <p className="text-gray-400 mt-2">Carregando eventos...</p>
            </div>
          ) : events.length > 0 ? (
            <div className="flex flex-col gap-4">
              {events
                .sort((a, b) => new Date(a.dataEvento) - new Date(b.dataEvento))
                .map((event) => (
                  <div
                    key={event.id}
                    className="p-4 rounded-xl bg-[#1a1a2e] shadow-md transition-all duration-300 hover:translate-x-1 hover:shadow-lg border-l-4 border-[#FBCB4E] group"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1 min-w-0">
                        <span className="text-lg text-[#FBCB4E] mb-2 block">
                          {formatEventDate(event.dataEvento)}
                        </span>
                        <h4 className="text-xl font-semibold text-white m-0 mb-2">
                          {event.titleEvent}
                        </h4>
                        {event.descriptionEvent && (
                          <p className="text-gray-300 text-sm m-0 mb-2 bg-blue-500/15 border border-blue-500/20 px-2.5 py-2 rounded-lg flex items-start gap-2 break-words whitespace-normal overflow-hidden">
                            <FileText className="w-4 h-4 text-blue-300 shrink-0 mt-0.5" />
                            <span>
                              <strong>Descrição:</strong> {event.descriptionEvent}
                            </span>
                          </p>
                        )}
                        {event.localEvento && (
                          <p className="text-gray-300 text-xs m-0 flex items-center gap-2 bg-emerald-500/15 border border-emerald-500/20 px-2.5 py-2 rounded-lg break-words">
                            <MapPin className="w-4 h-4 text-emerald-300 shrink-0" />
                            <span>
                              <strong>Local:</strong> {event.localEvento}
                            </span>
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-1 ml-2 shrink-0">
                        <button
                          onClick={() => handleEditClick(event)}
                          className="text-blue-400 hover:bg-blue-500/15 hover:text-blue-300 rounded-lg transition-colors duration-200 p-2 cursor-pointer"
                          title="Editar evento"
                          aria-label="Editar evento"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleDeleteEvent(event.id)}
                          className="text-red-400 hover:bg-red-500/15 hover:text-red-300 rounded-lg transition-colors duration-200 p-2 cursor-pointer"
                          title="Excluir evento"
                          aria-label="Excluir evento"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    {event.isCompleted && (
                      <span className="inline-block mt-2 px-2 py-1 bg-green-500/20 text-green-300 text-xs rounded">
                        Concluído
                      </span>
                    )}
                  </div>
                ))}
            </div>
          ) : (
            <div className="text-center py-10 flex flex-col items-center">
              <div className="w-16 h-16 rounded-2xl bg-[#FBCB4E]/15 border border-[#FBCB4E]/30 flex items-center justify-center mb-4 text-[#FBCB4E]">
                <CalendarDays className="w-8 h-8" />
              </div>
              <p className="text-gray-300 text-lg font-medium">Nenhum evento encontrado.</p>
              <p className="text-gray-500 text-sm mt-1">
                Selecione uma data e clique no "+" para adicionar seu primeiro
                evento.
              </p>
            </div>
          )}
          </div>
        </div>

        {/* MODAL DE NOVO EVENTO */}
        {modalVisible && (
          <div className="fixed z-[1000] left-0 top-0 w-full h-full bg-black/70 flex items-center justify-center transition-all duration-300">
            <div className="bg-[#292535] p-8 rounded-2xl shadow-2xl w-full max-w-md relative text-white">
              <span
                className="absolute top-4 right-4 text-3xl cursor-pointer text-[#FBCB4E] transition-all duration-200 hover:rotate-90 hover:text-[#ffd86e]"
                onClick={() => setModalVisible(false)}
              >
                &times;
              </span>
              <h2 className="mt-0 text-[#FBCB4E] text-2xl font-semibold mb-6">
                Novo Evento
              </h2>

              {selectedDate && (
                <div className="mb-4 p-3 bg-[#1a1a2e] rounded-lg border-l-4 border-[#FBCB4E]">
                  <p className="text-sm text-[#FBCB4E] mb-1">
                    Data selecionada no calendário:
                  </p>
                  <p className="text-white font-semibold">
                    {formatDateForDisplay(selectedDate)}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Você pode alterar a data e horário abaixo
                  </p>
                </div>
              )}

              <form className="flex flex-col gap-4">
                <div>
                  <label
                    htmlFor="event-title"
                    className="text-base font-semibold text-[#FBCB4E] text-left block mb-2"
                  >
                    Título do Evento *
                  </label>
                  <input
                    type="text"
                    id="event-title"
                    value={eventTitle}
                    onChange={(e) => setEventTitle(e.target.value)}
                    required
                    className="w-full p-3 rounded-lg border-2 border-gray-600 bg-[#1a1a2e] text-white text-base transition-all duration-300 focus:outline-none focus:border-[#FBCB4E] focus:ring-4 focus:ring-[#FBCB4E]/20"
                    placeholder="Ex: Reunião, Prova, Aniversário..."
                    autoFocus
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="event-date"
                      className="text-base font-semibold text-[#FBCB4E] text-left block mb-2"
                    >
                      Data
                    </label>
                    <input
                      type="date"
                      id="event-date"
                      value={
                        selectedDate
                          ? selectedDate.toISOString().split("T")[0]
                          : new Date().toISOString().split("T")[0]
                      }
                      onChange={(e) =>
                        setSelectedDate(new Date(e.target.value))
                      }
                      className="w-full p-3 rounded-lg border-2 border-gray-600 bg-[#1a1a2e] text-white text-base transition-all duration-300 focus:outline-none focus:border-[#FBCB4E] focus:ring-4 focus:ring-[#FBCB4E]/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="event-time"
                      className="text-base font-semibold text-[#FBCB4E] text-left block mb-2"
                    >
                      Horário
                    </label>
                    <select
                      id="event-time"
                      value={eventTime}
                      onChange={(e) => setEventTime(e.target.value)}
                      className="w-full p-3 rounded-lg border-2 border-gray-600 bg-[#1a1a2e] text-white text-base transition-all duration-300 focus:outline-none focus:border-[#FBCB4E] focus:ring-4 focus:ring-[#FBCB4E]/20"
                    >
                      {generateTimeOptions()}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="event-description"
                    className="text-base font-semibold text-[#FBCB4E] text-left block mb-2"
                  >
                    Descrição (Opcional)
                  </label>
                  <textarea
                    id="event-description"
                    value={eventDescription}
                    onChange={(e) => setEventDescription(e.target.value)}
                    rows="3"
                    className="w-full p-3 rounded-lg border-2 border-gray-600 bg-[#1a1a2e] text-white text-base transition-all duration-300 focus:outline-none focus:border-[#FBCB4E] focus:ring-4 focus:ring-[#FBCB4E]/20 resize-none"
                    placeholder="Detalhes do evento..."
                  />
                </div>

                <div>
                  <label
                    htmlFor="event-location"
                    className="text-base font-semibold text-[#FBCB4E] text-left block mb-2"
                  >
                    Local (Opcional)
                  </label>
                  <input
                    type="text"
                    id="event-location"
                    value={eventLocation}
                    onChange={(e) => setEventLocation(e.target.value)}
                    className="w-full p-3 rounded-lg border-2 border-gray-600 bg-[#1a1a2e] text-white text-base transition-all duration-300 focus:outline-none focus:border-[#FBCB4E] focus:ring-4 focus:ring-[#FBCB4E]/20"
                    placeholder="Ex: Sala 305, Online, Biblioteca..."
                  />
                </div>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={!eventTitle}
                  className="w-full p-3 rounded-lg border-none bg-[#FBCB4E] text-[#292535] text-base font-semibold cursor-pointer transition-all duration-300 hover:bg-[#ffd86e] disabled:bg-gray-500 disabled:cursor-not-allowed mt-4"
                >
                  Salvar Evento
                </button>
              </form>
            </div>
          </div>
        )}

        {/* MODAL DE EDIÇÃO */}
        {editModalVisible && editingEvent && (
          <div className="fixed z-[1000] left-0 top-0 w-full h-full bg-black/70 flex items-center justify-center transition-all duration-300">
            <div className="bg-[#292535] p-8 rounded-2xl shadow-2xl w-full max-w-md relative text-white">
              <span
                className="absolute top-4 right-4 text-3xl cursor-pointer text-[#FBCB4E] transition-all duration-200 hover:rotate-90 hover:text-[#ffd86e]"
                onClick={handleCancelEdit}
              >
                &times;
              </span>
              <h2 className="mt-0 text-[#FBCB4E] text-2xl font-semibold mb-6">
                Editar Evento
              </h2>

              <div className="mb-4 p-3 bg-[#1a1a2e] rounded-lg border-l-4 border-blue-500">
                <p className="text-sm text-blue-400 mb-1">Editando evento:</p>
                <p className="text-white font-semibold text-sm">
                  "{editingEvent.titleEvent}"
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Criado em:{" "}
                  {new Date(editingEvent.createdAt).toLocaleDateString("pt-BR")}
                </p>
              </div>

              <form className="flex flex-col gap-4">
                <div>
                  <label
                    htmlFor="edit-event-title"
                    className="text-base font-semibold text-[#FBCB4E] text-left block mb-2"
                  >
                    Título do Evento *
                  </label>
                  <input
                    type="text"
                    id="edit-event-title"
                    value={eventTitle}
                    onChange={(e) => setEventTitle(e.target.value)}
                    required
                    className="w-full p-3 rounded-lg border-2 border-gray-600 bg-[#1a1a2e] text-white text-base transition-all duration-300 focus:outline-none focus:border-[#FBCB4E] focus:ring-4 focus:ring-[#FBCB4E]/20"
                    placeholder="Ex: Reunião, Prova, Aniversário..."
                    autoFocus
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="edit-event-date"
                      className="text-base font-semibold text-[#FBCB4E] text-left block mb-2"
                    >
                      Data
                    </label>
                    <input
                      type="date"
                      id="edit-event-date"
                      value={
                        selectedDate
                          ? selectedDate.toISOString().split("T")[0]
                          : new Date().toISOString().split("T")[0]
                      }
                      onChange={(e) =>
                        setSelectedDate(new Date(e.target.value))
                      }
                      className="w-full p-3 rounded-lg border-2 border-gray-600 bg-[#1a1a2e] text-white text-base transition-all duration-300 focus:outline-none focus:border-[#FBCB4E] focus:ring-4 focus:ring-[#FBCB4E]/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="edit-event-time"
                      className="text-base font-semibold text-[#FBCB4E] text-left block mb-2"
                    >
                      Horário
                    </label>
                    <select
                      id="edit-event-time"
                      value={eventTime}
                      onChange={(e) => setEventTime(e.target.value)}
                      className="w-full p-3 rounded-lg border-2 border-gray-600 bg-[#1a1a2e] text-white text-base transition-all duration-300 focus:outline-none focus:border-[#FBCB4E] focus:ring-4 focus:ring-[#FBCB4E]/20"
                    >
                      {generateTimeOptions()}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="edit-event-description"
                    className="text-base font-semibold text-[#FBCB4E] text-left block mb-2"
                  >
                    Descrição (Opcional)
                  </label>
                  <textarea
                    id="edit-event-description"
                    value={eventDescription}
                    onChange={(e) => setEventDescription(e.target.value)}
                    rows="3"
                    className="w-full p-3 rounded-lg border-2 border-gray-600 bg-[#1a1a2e] text-white text-base transition-all duration-300 focus:outline-none focus:border-[#FBCB4E] focus:ring-4 focus:ring-[#FBCB4E]/20 resize-none"
                    placeholder="Detalhes do evento..."
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit-event-location"
                    className="text-base font-semibold text-[#FBCB4E] text-left block mb-2"
                  >
                    Local (Opcional)
                  </label>
                  <input
                    type="text"
                    id="edit-event-location"
                    value={eventLocation}
                    onChange={(e) => setEventLocation(e.target.value)}
                    className="w-full p-3 rounded-lg border-2 border-gray-600 bg-[#1a1a2e] text-white text-base transition-all duration-300 focus:outline-none focus:border-[#FBCB4E] focus:ring-4 focus:ring-[#FBCB4E]/20"
                    placeholder="Ex: Sala 305, Online, Biblioteca..."
                  />
                </div>

                <div className="flex gap-3 mt-4">
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="flex-1 p-3 rounded-lg border-2 border-gray-600 bg-transparent text-gray-300 text-base font-semibold cursor-pointer transition-all duration-300 hover:bg-gray-600 hover:text-white"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveEdit}
                    disabled={!eventTitle}
                    className="flex-1 p-3 rounded-lg border-none bg-[#FBCB4E] text-[#292535] text-base font-semibold cursor-pointer transition-all duration-300 hover:bg-[#ffd86e] disabled:bg-gray-500 disabled:cursor-not-allowed"
                  >
                    Salvar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AgendaPage;