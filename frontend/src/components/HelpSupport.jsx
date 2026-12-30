
import { useState,useEffect } from "react";
import {
  Search,
  ChevronDown,
  MessageCircle,
  Mail,
  BookOpen,
  Wallet,
  CreditCard,
  BarChart3,
  Send,
} from "lucide-react";

import "../App.css";

const faqs = [
  {
    category: "Dashboard",
    question: "What can I see on the Dashboard?",
    answer:
      "The Dashboard gives you an overview of your monthly income, expenses, balance, savings, charts, and recent transactions.",
  },
  {
    category: "Expenses",
    question: "How can I add a new expense?",
    answer:
      "Open the Dashboard or Transactions section. Enter the expense name, amount, category, and date in the Add Expense form, then save it.",
  },
  {
    category: "Expenses",
    question: "Can I edit or delete an expense?",
    answer:
      "Yes. Go to the Transactions section and use the Edit or Delete action next to the relevant expense.",
  },
  {
    category: "Income",
    question: "How can I record my income?",
    answer:
      "Use the Add Income form in the Dashboard or Transactions section. Enter the income source, amount, category, and date.",
  },
  {
    category: "Budgets",
    question: "How do I create a monthly budget?",
    answer:
      "Open Budgets, choose a month and category, enter your budget amount, and save it. You can also create an Overall budget.",
  },
  {
    category: "Budgets",
    question: "What do the budget alerts mean?",
    answer:
      "Good means spending is below 80% of the budget. Warning means spending has reached at least 80%. Exceeded means spending has reached or passed 100%.",
  },
  {
    category: "Analytics",
    question: "What does the Analytics page show?",
    answer:
      "Analytics displays income, expenses, net savings, savings rate, monthly comparisons, category breakdowns, and financial insights.",
  },
  {
    category: "Analytics",
    question: "Why are my Analytics values showing zero?",
    answer:
      "First check the selected month. Analytics only includes transactions dated in that month. If values are still zero, verify that your transactions are saved and have valid dates.",
  },
];

const categories = [
  "All",
  "Dashboard",
  "Expenses",
  "Income",
  "Budgets",
  "Analytics",
];

function HelpSupport() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [openFaq, setOpenFaq] = useState(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [formMessage, setFormMessage] = useState("");


  const [isSubmitting, setIsSubmitting] = useState(false);
  const [supportMessages, setSupportMessages] = useState([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(true);
  const [supportFetchError, setSupportFetchError] = useState("");
  const filteredFaqs = faqs.filter((faq) => {
    const matchesSearch =
      faq.question.toLowerCase().includes(search.toLowerCase()) ||
      faq.answer.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      faq.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });
  async function loadSupportMessages() {
    try {
      setSupportFetchError("");

      const response = await fetch("http://localhost:5002/support", {
        method: "GET",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load support messages.");
      }

      setSupportMessages(data);
    } catch (error) {
      console.error("Support messages fetch error:", error);
      setSupportFetchError(error.message);
    } finally {
      setIsLoadingMessages(false);
    }
  }

  useEffect(() => {
    loadSupportMessages();
  }, []);

  // function handleSubmit(event) {
  //   event.preventDefault();

  //   if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
  //     setFormMessage("Please fill in all the fields.");
  //     return;
  //   }

  //   // This is a frontend demo form.
  //   // Connect a backend or email service to actually send messages.
  //   setFormMessage(
  //     "Your form is validated! Message sending is not connected yet. Please connect a backend support endpoint."
  //   );
  // }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormMessage("");

    if (
      !name.trim() ||
      !email.trim() ||
      !subject.trim() ||
      !message.trim()
    ) {
      setFormMessage("Please fill in all the fields.");
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await fetch("http://localhost:5002/support", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          name,
          email,
          subject,
          message,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to submit your message.");
      }

      setFormMessage(
        "Your message has been saved successfully! Our support team can review it."
      );

      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      await loadSupportMessages();

    } catch (error) {
      console.error("Support submission error:", error);

      setFormMessage(
        error.message || "Unable to submit your message. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="help-page">
      {/* Page heading */}
      <div className="help-heading">
        <div>
          <h1>Help & Support</h1>
          <p>Find answers and learn how to use ExpenseWise.</p>
        </div>
      </div>

      {/* Welcome banner */}
      <div className="help-banner">
        <div className="help-banner-icon">
          <MessageCircle size={30} />
        </div>

        <div>
          <h2>How can we help you?</h2>
          <p>
            Search frequently asked questions or explore the guides below.
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="help-search">
        <Search size={20} />

        <input
          type="text"
          placeholder="Search your questions..."
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setOpenFaq(null);
          }}
        />
      </div>

      {/* FAQ section */}
      <section className="help-section">
        <div className="help-section-heading">
          <div>
            <h2>Frequently Asked Questions</h2>
            <p>Find quick answers to common questions.</p>
          </div>
        </div>

        <div className="help-categories">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={
                selectedCategory === category ? "help-category active" : "help-category"
              }
              onClick={() => {
                setSelectedCategory(category);
                setOpenFaq(null);
              }}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="help-faq-list">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq, index) => {
              const isOpen = openFaq === index;

              return (
                <div className="help-faq-item" key={faq.question}>
                  <button
                    type="button"
                    className="help-faq-question"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    aria-expanded={isOpen}
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      size={19}
                      className={isOpen ? "faq-chevron open" : "faq-chevron"}
                    />
                  </button>

                  {isOpen && (
                    <div className="help-faq-answer">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <p className="help-empty">
              No matching questions found. Try another search.
            </p>
          )}
        </div>
      </section>

      {/* Quick guides */}
      <section className="help-section">
        <div className="help-section-heading">
          <div>
            <h2>Quick Guides</h2>
            <p>Learn about the main ExpenseWise features.</p>
          </div>
        </div>

        <div className="help-guide-grid">
          <div className="help-guide-card">
            <Wallet size={25} />
            <h3>Manage Expenses</h3>
            <p>Record, edit, delete, and organize your expenses.</p>
          </div>

          <div className="help-guide-card">
            <CreditCard size={25} />
            <h3>Track Income</h3>
            <p>Record your income sources and monitor earnings.</p>
          </div>

          <div className="help-guide-card">
            <BookOpen size={25} />
            <h3>Set Budgets</h3>
            <p>Create monthly spending limits and monitor progress.</p>
          </div>

          <div className="help-guide-card">
            <BarChart3 size={25} />
            <h3>View Analytics</h3>
            <p>Understand spending patterns and savings trends.</p>
          </div>
        </div>
      </section>

      {/* Contact support */}
      <section className="help-section">
        <div className="help-section-heading">
          <div>
            <h2>Contact Support</h2>
            <p>Have a question? Send us your message.</p>
          </div>
        </div>

        <div className="help-contact-card">
          <div className="help-contact-intro">
            <Mail size={28} />
            <h3>Send us a message</h3>
            <p>
              Describe your issue or question using the form below.
            </p>
          </div>

          <form className="help-contact-form" onSubmit={handleSubmit}>
            <div className="help-form-grid">
              <div>
                <label htmlFor="support-name">Your Name</label>
                <input
                  id="support-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter your name"
                  required
                />
              </div>

              <div>
                <label htmlFor="support-email">Email Address</label>
                <input
                  id="support-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter your email"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="support-subject">Subject</label>
              <input
                id="support-subject"
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                placeholder="Enter the subject"
                required
              />
            </div>

            <div>
              <label htmlFor="support-message">Message</label>
              <textarea
                id="support-message"
                rows="5"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Describe how we can help..."
                required
              />
            </div>

            {/* <button type="submit" className="help-submit-btn">
              <Send size={17} />
              Submit Message
            </button> */}
            <button
  type="submit"
  className="help-submit-btn"
  disabled={isSubmitting}
>
  <Send size={17} />
  {isSubmitting ? "Submitting..." : "Submit Message"}
</button>

            {formMessage && (
              <p className="help-form-message" role="status">
                {formMessage}
              </p>
            )}
          </form>
        </div>
      </section>

      {/* My Support Messages */}
<section className="help-section">
  <div className="help-section-heading">
    <div>
      <h2>My Support Messages</h2>
      <p>View the messages you have submitted.</p>
    </div>
  </div>

  {isLoadingMessages ? (
    <p>Loading your messages...</p>
  ) : supportFetchError ? (
    <p>{supportFetchError}</p>
  ) : supportMessages.length === 0 ? (
    <p>You haven't submitted any support messages yet.</p>
  ) : (
    <div className="help-faq-list">
      {supportMessages.map((item) => (
        <div className="help-faq-item" key={item.id}>
          <div className="help-faq-question">
            <span>{item.subject}</span>
          </div>

          <div className="help-faq-answer">
            <p>{item.message}</p>
            <small>
              Submitted: {item.created_at}
            </small>
          </div>
        </div>
      ))}
    </div>
  )}
</section>
    </div>
  );
}

export default HelpSupport;
