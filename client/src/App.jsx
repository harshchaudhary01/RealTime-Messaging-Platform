import React, { useState } from 'react'
import { useRef } from 'react';
import { useEffect } from 'react';
import { connectWS } from './ws';
import { GooeyToaster, gooeyToast } from 'goey-toast'
import 'goey-toast/styles.css'

const App = () => {

  const socket = useRef(null);

  const [userName, setUserName] = useState("");
  const [groupName, setGroupName] = useState("Family Group Chat");
  const [liveText, setLiveText] = useState("");
  const [messages, setMessages] = useState([]);
  const [showNamePopup, setShowNamePopup] = useState(true);

  const [inputNameError, setInputNameError] = useState("");

  const [inputName, setInputName] = useState("");

  const [typers, setTypers] = useState([]);
  const [text, setText] = useState("");

  const liveTextChanging = (e) => {
    setLiveText(e.target.value);
  }

  const namePopupHandler = () => {
    if (!inputName.trim()) {
      setInputNameError("Field required: NameError!");
      return;
    }
    setUserName(inputName);
    socket.current.emit("joinRoom", inputName)
    setShowNamePopup(false);
  }

  const messageHandler = () => {
    const t = liveText.trim();
    if (!t) return;

    const msg = {
      id: Date.now(),
      text: t,
      sender: userName,
      ts: Date.now(),
    }
    setMessages([...messages, msg]);

    // emit
    socket.current.emit('chatMessage', msg);

    setLiveText("");
  }

  useEffect(() => {
    socket.current = connectWS();

    socket.current.on("connect", (userName) => {
      socket.current.on('roomNotice', (userName) => {

        const toastMsg = userName + " has joined to this group";

        gooeyToast.success(toastMsg, {
          preset: "bouncy",
          showProgress: true,
          classNames: {
            wrapper: "my-toast-wrapper",
            title: "my-toast-title",
          },
          timing: {
            displayDuration: 6000,
          },
        });
        console.log(`${userName} has joined the room!`);
      })

      socket.current.on("chatMessage", (msg) => {
        // push to existing message list...
        console.log('msg', msg);
        setMessages((prev) => [...prev, msg])
      })
    })
  }, [])

  return (
    <>
      <GooeyToaster position="top-center" showProgress />
      <div className='h-screen w-full bg-[#F4F4F4] flex items-center justify-center font-inter border-t-4 border-green-500'>
        {showNamePopup &&
          <div className='py-8 px-8 border border-gray-200 rounded-lg shadow-lg'>
            <h1 className='text-2xl font-semibold text-green-500'>Enter Your Name</h1>
            <p className='text-sm text-gray-500'>Enter your name for proceeding towards group chat.</p>
            <input onChange={(e) => {
              setInputName(e.target.value)
              setInputNameError("");
            }} value={inputName} className='w-full outline-none my-4 border border-black h-10 rounded-2xl px-3 focus:border focus:border-green-500' placeholder='Your name (e.g. John Doe)' type="text" />
            {inputNameError && <p className='text-sm text-red-500 mb-1'>{inputNameError}</p>}
            <button onClick={namePopupHandler} className='px-4 py-2 bg-green-500 active:bg-green-600 text-white font-bold rounded-4xl'>Let's Start!</button>
          </div>}

        {!showNamePopup && <div className=' h-screen w-full sm:h-[95%] sm:w-[95%] md:w-[80%] lg:w-[60%] xl:w-[40%] border border-gray-200 rounded-none sm:rounded-lg shadow-lg overflow-hidden'>
          {/* Profile Area */}
          <div className='h-[10%] w-full bg-white flex justify-between px-4 items-center'>
            <div className='flex flex-1 gap-3 items-center'>
              <p className='w-10 h-10 flex items-center justify-center bg-green-700 text-white rounded-full'>{groupName[0]}</p>
              <div className='flex flex-col'>
                <p className='font-bold'>{groupName}</p>
                <p className='text-xs font-medium'>Someone is typing...</p>
              </div>
            </div>
            <p className='text-sm'>Signed in as <span className='font-bold'>{userName.trim().split(' ')[0]}</span></p>
          </div>
          {/* Chat Area */}
          <div className='h-[80%] w-full flex-1 overflow-y-auto p-4 space-y-3 flex flex-col bg-[url("/chatbg.png")]'>
            {messages.map((m) => {
              const mine = m.sender === userName;
              return (
                <div
                  key={m.id}
                  className={`flex ${mine ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`relative w-fit max-w-[75%] px-3 pt-2 pb-5 my-1 rounded-lg shadow-sm ${mine
                      ? "bg-[#d9fdd3] rounded-br-sm"
                      : "bg-white rounded-bl-sm"
                      }`}
                  >
                    {/* Sender Name (only for others in WhatsApp groups) */}
                    {!mine && (
                      <p className="text-[12px] font-semibold text-[#128C7E] mb-1">
                        {m.sender}
                      </p>
                    )}

                    {/* Message */}
                    <p className="text-[15px] leading-5 text-[#303030] whitespace-pre-wrap wrap-anywhere pr-12">
                      {m.text}
                    </p>

                    {/* Time */}
                    {/* <span className="absolute bottom-1 right-2 text-[11px] text-gray-500">
                    {new Date(m.ts).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span> */}

                    {/* Replace the time section with this for blue tick... */}

                    <div className="absolute bottom-1 right-2 flex items-center gap-1">
                      <span className="text-[11px] text-gray-500">
                        {new Date(m.ts).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>

                      {mine && (
                        <svg
                          className="w-4 h-4"
                          viewBox="0 0 16 15"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M1.5 8L5.2 11.5L12 3.5"
                            stroke="#53BDEB"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M5 8L8.7 11.5L15.5 3.5"
                            stroke="#53BDEB"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
          {/* Writing Area */}
          <div className='relative h-[10%] w-full bg-white flex items-center justify-center py-2'>
            <textarea rows={1} cols={1} placeholder='Enter a message...'
              className='w-[90%] h-full py-2 px-5 resize-none border border-gray-400 rounded-3xl outline-none flex items-center justify-center'
              onChange={liveTextChanging}
              value={liveText}
            ></textarea>
            {liveText && <button onClick={messageHandler}><img className='absolute top-3 right-10 h-10 w-10 p-2 bg-green-600 rounded-full' src="./sendbtn.png" alt="chatbtn" /></button>}
          </div>
        </div>}
      </div>
    </>
  )
}

export default App
