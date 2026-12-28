import { useCallback, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Archive,
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  CheckCheck,
  Inbox,
  Mail,
  MessageSquare,
  RefreshCw,
  Search,
  Trash2,
  UserRound,
  Wallet,
  X,
} from "lucide-react";
import { contactRequest } from "../services/contactApi";
import EmailAction from "../components/contact/EmailAction";
import DeleteMessageDialog from "./DeleteMessageDialog";
import CenteredNotice from "./CenteredNotice";
import "./contactInbox.css";

const statuses = ["new", "read", "replied", "archived"];
const label = (value) => value[0].toUpperCase() + value.slice(1);
const date = (value) =>
  new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
const shortDate = (value) =>
  new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(
    new Date(value),
  );
const initials = (name) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

export default function ContactInbox({ search = "" }) {
  const client = useQueryClient();
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [localSearch, setLocalSearch] = useState("");
  const [mobileDetail, setMobileDetail] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [notice, setNotice] = useState("");
  const dismissNotice = useCallback(() => setNotice(""), []);
  const inbox = useQuery({
    queryKey: ["contact-inbox"],
    queryFn: ({ signal }) => contactRequest("", { signal }),
    retry: false,
    refetchInterval: (query) =>
      query.state.status === "error" ? false : 30000,
  });
  const update = useMutation({
    mutationFn: ({ id, status }) =>
      contactRequest(`/${id}`, { method: "PATCH", body: { status } }),
    onSuccess: (message) =>
      client.setQueryData(["contact-inbox"], (old) =>
        old?.map((item) => (item._id === message._id ? message : item)),
      ),
  });
  const remove = useMutation({
    mutationFn: (id) => contactRequest(`/${id}`, { method: "DELETE" }),
    onSuccess: (_, id) => {
      client.setQueryData(["contact-inbox"], (old) =>
        old?.filter((item) => item._id !== id),
      );
      setDeleting(null);
      setSelected(null);
      setMobileDetail(false);
      setNotice("Message deleted.");
    },
  });
  const messages = inbox.data || [];
  const visible = useMemo(
    () =>
      messages.filter((item) => {
        const text =
          `${item.name} ${item.email} ${item.subject} ${item.message}`.toLowerCase();
        return (
          (filter === "all" || item.status === filter) &&
          [search, localSearch].every((term) =>
            text.includes(term.trim().toLowerCase()),
          )
        );
      }),
    [messages, filter, search, localSearch],
  );
  const current = selected
    ? messages.find((item) => item._id === selected)
    : visible[0];
  function select(item) {
    setSelected(item._id);
    setMobileDetail(true);
    if (item.status === "new") update.mutate({ id: item._id, status: "read" });
  }
  function changeFilter(status) {
    setFilter(status);
    setSelected(null);
    setMobileDetail(false);
  }
  return (
    <div className="inbox-workspace">
      <div className="aw-heading project-page-heading">
        <div>
          <span className="aw-kicker">Communication</span>
          <h1>Contact inbox</h1>
          <p>Review and manage inquiries sent through your portfolio.</p>
        </div>
        <button
          className="aw-button aw-secondary"
          disabled={inbox.isFetching}
          onClick={() => inbox.refetch()}
        >
          <RefreshCw size={15} /> Refresh
        </button>
      </div>
      {notice && <CenteredNotice message={notice} onClose={dismissNotice} />}
      {inbox.isPending ? (
        <p role="status">Loading inbox…</p>
      ) : inbox.error?.status === 401 ? (
        <div className="inbox-access-message" role="status">
          <span>
            <Mail size={21} />
          </span>
          <div>
            <strong>Inbox unavailable</strong>
            <p>
              Sign in to your portfolio account, then refresh to view inquiries.
            </p>
          </div>
        </div>
      ) : inbox.isError ? (
        <p role="alert">{inbox.error.message}</p>
      ) : (
        <>
          <div className="inbox-summary">
            <div>
              <Inbox size={19} />
              <span>
                <strong>{messages.length}</strong>
                <small>Total inquiries</small>
              </span>
            </div>
            <div>
              <Mail size={19} />
              <span>
                <strong>
                  {messages.filter((item) => item.status === "new").length}
                </strong>
                <small>New messages</small>
              </span>
            </div>
            <div>
              <MessageSquare size={19} />
              <span>
                <strong>
                  {messages.filter((item) => item.status === "replied").length}
                </strong>
                <small>Replied</small>
              </span>
            </div>
          </div>
          <div className="inbox-toolbar">
            <div className="inbox-filters" aria-label="Filter messages">
              {["all", ...statuses].map((status) => (
                <button
                  key={status}
                  aria-pressed={filter === status}
                  onClick={() => changeFilter(status)}
                >
                  {label(status)}{" "}
                  <span>
                    {status === "all"
                      ? messages.length
                      : messages.filter((item) => item.status === status)
                          .length}
                  </span>
                </button>
              ))}
            </div>
            <label className="inbox-search">
              <Search size={16} />
              <input
                value={localSearch}
                onChange={(event) => {
                  setLocalSearch(event.target.value);
                  setSelected(null);
                  setMobileDetail(false);
                }}
                placeholder="Search inquiries"
                aria-label="Search inquiries"
              />
              {localSearch && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setLocalSearch("")}
                >
                  <X size={14} />
                </button>
              )}
            </label>
          </div>
          <div className={`inbox-layout${mobileDetail ? " show-detail" : ""}`}>
            <section className="inbox-list" aria-label="Messages">
              <div className="inbox-list-heading">
                <strong>Inquiries</strong>
                <span>{visible.length} messages</span>
              </div>
              {!visible.length ? (
                <div className="inbox-empty">
                  <Inbox size={25} />
                  <strong>No inquiries found</strong>
                  <p>
                    {messages.length
                      ? "Try a different filter or search."
                      : "New messages from your contact form will appear here."}
                  </p>
                </div>
              ) : (
                visible.map((item) => (
                  <button
                    className={`inbox-row${current?._id === item._id ? " active" : ""}`}
                    aria-pressed={current?._id === item._id}
                    key={item._id}
                    onClick={() => select(item)}
                  >
                    <span className="inbox-avatar" aria-hidden="true">
                      {initials(item.name)}
                    </span>
                    <span className="inbox-row-content">
                      <span className="inbox-row-top">
                        <strong>{item.name}</strong>
                        <small>{shortDate(item.createdAt)}</small>
                      </span>
                      <span className="inbox-row-subject">{item.subject}</span>
                      <span className="inbox-row-preview">{item.message}</span>
                      {item.status === "new" && (
                        <span className="inbox-unread">New inquiry</span>
                      )}
                    </span>
                  </button>
                ))
              )}
            </section>
            <section className="inbox-detail" aria-label="Message details">
              {current ? (
                <>
                  <button
                    className="inbox-back"
                    onClick={() => setMobileDetail(false)}
                  >
                    <ArrowLeft size={15} /> Back to inquiries
                  </button>
                  <div className="inbox-detail-heading">
                    <span className="aw-kicker">Inquiry details</span>
                    <span className={`inbox-status ${current.status}`}>
                      {label(current.status)}
                    </span>
                  </div>
                  <h2>{current.subject}</h2>
                  <div className="inbox-detail-facts">
                    <div>
                      <UserRound size={17} />
                      <span>
                        <small>Sender</small>
                        <strong>{current.name}</strong>
                        <EmailAction email={current.email}>
                          {current.email}
                        </EmailAction>
                      </span>
                    </div>
                    <div>
                      <CalendarDays size={17} />
                      <span>
                        <small>Received</small>
                        <strong>{date(current.createdAt)}</strong>
                      </span>
                    </div>
                    <div>
                      <Wallet size={17} />
                      <span>
                        <small>Estimated budget</small>
                        <strong>{current.budget || "Not specified"}</strong>
                      </span>
                    </div>
                  </div>
                  <div className="inbox-message-block">
                    <h3>Message</h3>
                    <p className="inbox-message">{current.message}</p>
                  </div>
                  <div className="inbox-actions">
                    <EmailAction
                      className="aw-button aw-primary"
                      email={current.email}
                      subject={"Re: " + current.subject}
                    >
                      <ArrowUpRight size={15} /> Reply by email
                    </EmailAction>
                    <button
                      className="aw-button aw-secondary"
                      disabled={
                        update.isPending || current.status === "replied"
                      }
                      onClick={() =>
                        update.mutate({ id: current._id, status: "replied" })
                      }
                    >
                      <CheckCheck size={15} />{" "}
                      {current.status === "replied"
                        ? "Replied"
                        : "Mark replied"}
                    </button>
                    {current.status === "new" && (
                      <button
                        className="aw-button aw-secondary"
                        disabled={update.isPending}
                        onClick={() =>
                          update.mutate({ id: current._id, status: "read" })
                        }
                      >
                        Mark read
                      </button>
                    )}
                    <button
                      className="aw-button aw-secondary"
                      disabled={update.isPending}
                      onClick={() =>
                        update.mutate({
                          id: current._id,
                          status:
                            current.status === "archived" ? "read" : "archived",
                        })
                      }
                    >
                      <Archive size={15} />{" "}
                      {current.status === "archived" ? "Restore" : "Archive"}
                    </button>
                    <button
                      className="inbox-delete-action"
                      onClick={() => {
                        remove.reset();
                        setDeleting(current);
                      }}
                    >
                      <Trash2 size={15} /> Delete
                    </button>
                  </div>
                  {update.isError && <p role="alert">{update.error.message}</p>}
                  {update.isSuccess && update.variables?.id === current._id && (
                    <p className="inbox-feedback" role="status">
                      Message status updated.
                    </p>
                  )}
                </>
              ) : (
                <div className="inbox-empty">
                  <MessageSquare size={27} />
                  <h2>Select an inquiry</h2>
                  <p>Choose a message to view its full details.</p>
                </div>
              )}
            </section>
          </div>
        </>
      )}
      {deleting && (
        <DeleteMessageDialog
          message={deleting}
          pending={remove.isPending}
          error={remove.error?.message}
          onCancel={() => setDeleting(null)}
          onConfirm={() => remove.mutate(deleting._id)}
        />
      )}
    </div>
  );
}
