require('dotenv').config();
const { Bot, GrammyError, HttpError, Keyboard, InlineKeyboard} = require('grammy'); 

const {hydrate} = require('@grammyjs/hydrate');

const TOKEN = '8295341090:AAFHwp7wGurFiIV8l2M8Fx94XouIRiy_QeU'

const bot = new Bot(TOKEN);
bot.use(hydrate());
// подсказка команд (писать только мелкими буквами)
bot.api.setMyCommands([
    {
        command: 'start',
        description: 'Запуск Бота',
    },
    {
        command: 'mood',
        description: 'Оценить настроение',
    },
    {
        command: 'share',
        description: 'Поделитесь данными',
    },
    {
        command: 'inline_keyboard',
        description: 'Поделитесь данными',
    },
    {
        command: 'menu',
        description: 'Получить меню',
    }
]);
bot.command('start', async (ctx) => {
  await ctx.reply('Привет! Я бот.', {
      reply_parameters: {message_id: ctx.msg.message_id} // ответ в форме ответа
  });
});

const menuKeyboard = new InlineKeyboard().text('Узнать статус заказа', 'order-status').text('Обратиться в поддержку', 'support');
const backKeyboard = new InlineKeyboard().text('< Назад в меню', 'back');

bot.command('menu', async (ctx) => {
  await ctx.reply('Выберите пункт меню', {
      reply_markup: menuKeyboard,
  });
});

bot.callbackQuery('order-status', async (ctx) => {
  await ctx.callbackQuery.message.editText('Статус заказа: в пути', {
    reply_markup: backKeyboard,
  });
  await ctx.answerCallbackQuery();
})

bot.callbackQuery('support', async (ctx) => {
  await ctx.callbackQuery.message.editText('Напишите ваш запрос', {
    reply_markup: backKeyboard,
  });
  await ctx.answerCallbackQuery();
})

bot.callbackQuery('back', async (ctx) => {
  await ctx.callbackQuery.message.editText('Выберите пункт меню', {
    reply_markup: menuKeyboard,
  });
  await ctx.answerCallbackQuery();
})


// inline клавиатура
bot.command('inline_keyboard', async (ctx) => {
    const inlineKeyboard = new InlineKeyboard().text('1', 'button-1').row().text('2', 'button-2').row().text('3', 'button-3');
    await ctx.reply("Выберите цифру", {
      reply_markup: inlineKeyboard
    });
})
///// когда много вариантов
// bot.on('callback_query:data', async(ctx) => {
//    await ctx.answerCallbackQuery();
//    await ctx.reply(`Вы нажали кнопку: ${ctx.callbackQuery.data}`);
// });
bot.callbackQuery(/button-[1-3]/, async (ctx) => {
     await ctx.answerCallbackQuery();
     await ctx.reply(`Вы нажали кнопку: ${ctx.callbackQuery.data}`);
});
////
bot.command('share', async (ctx) => {
    const shareKeyboard = new Keyboard().requestLocation('Геолокация').requestContact('Контакт').requestPoll('Опрос').placeholder('Укажи данные').resized()// плэйсхолдер только для мобилы
    await ctx.reply('Чем хочешь поделиться?',{
        reply_markup: shareKeyboard
    })
})

bot.command('mood', async (ctx) => {
    // const moodKeyboard = new Keyboard().text('Good').row().text('Normal').row().text('Bad').resized();//resized - норм размер ,row друг под другом, oneTime - после нажатия исчезает
    const moodLabels = ['Good','Normal','Bad']
    const rows = moodLabels.map((label) => {
      return [
        Keyboard.text(label)
      ]
    })
    const moodKeyboard2 = Keyboard.from(rows).resized()
    await ctx.reply('Как настроение?', {
    reply_markup: moodKeyboard2
    });
})

bot.on(':contact', async (ctx) => {
    await ctx.reply('Спасибо за контакт')
    
})


bot.hears('Good', async (ctx) => {
    await ctx.reply('Класс!',  {
        reply_markup: {remove_keyboard: true}
    })
    
})
// ответ на любое сообщение// :фильтр(photo, voice, text!можно без mssage!)(message:entetes:url, email итд)///////////////////////////////////////////////////////////////
// await ctx.react() - реакция на сообщение
// bot.on(':photo').on('::hashtag',(, async (ctx) => {}); // двойной фильтр 

// свой фильтр
// bot.on('msg').filter((ctx) => {
//     return ctx.from.id=== 1462071459;
// }, async (ctx) => {
//     await ctx.reply("Привет, админ!");
// });
// вычлинение слова без учёта пробелов
// bot.hears( /пинг/, async (ctx) => {
//     await ctx.reply('понг');
// });
// // Получение ID
// bot.hears( 'ID', async (ctx) => {
//     await ctx.reply(`Ваш ID: ${ctx.from.id}`);
// });

bot.on('message', async (ctx) => {
    await ctx.reply('Надо подумать...');
});


// // несколько команд через массив []
// bot.command(['say_hello', 'hello', 'sayhi'], async (ctx) => {
//     await ctx.reply('hello')
// })
// обработка ошибок////////////////////////////////////////////////////////////////////////
bot.catch((err) => {
  const ctx = err.ctx;
  console.error(`Error while handling update ${ctx.update.update_id}:`);
  const e = err.error;

  if(e instanceof GrammyError) {
    console.error("Error in request:", e.description);
  }else if (e instanceof HttpError) {
    console.error("Could not contact Telegram:", e);
  }else{
    console.error("Unknown error:", e);
  }
});


bot.start();